import { useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { TripRefused } from "@domain/entities/errors";
import { TripGroupType } from "@domain/entities/travel/TripExpenseEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import useBookingLinkViewModel from "./useBookingLinkViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@presentation/i18n", () => ({
  useTranslationLocale: () => ({ getLocale: () => ({ languageTag: "en-US" }) }),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    getBookingCandidatesUseCase: {
      execute: jest.fn(),
      uniqueName: "candidates",
    },
    linkBookingRowsUseCase: { execute: jest.fn(), uniqueName: "link" },
  },
}));

const candidate = {
  currency: "BRL",
  date: "2027-04-03",
  description: "Taxi",
  groupId: "g1",
  groupType: TripGroupType.SINGLE,
  inTrip: true,
  value: 5000,
};
const query = new UseQueryFixture<unknown>();
const link = new UseMutationFixture<unknown, unknown>();

function setup() {
  jest.mocked(useQuery).mockImplementation((() => query.build()) as never);
  jest.mocked(useMutation).mockImplementation((() => link.build()) as never);

  return renderHook(() => useBookingLinkViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  query.reset().withData({
    items: [candidate, { ...candidate, groupId: "g2", inTrip: false }],
    nextCursor: null,
  });
  link.reset();
  jest
    .mocked(useLocalSearchParams)
    .mockReturnValue({ bookingId: "book-1", tripId: "trip-1" });
});

describe("useBookingLinkViewModel (spec 151 FR 16)", () => {
  it("SHOULD split the trip groups from the other transactions", () => {
    const { result } = setup();

    expect(result.current.inTrip.map((item) => item.groupId)).toEqual(["g1"]);
    expect(result.current.others.map((item) => item.groupId)).toEqual(["g2"]);
  });

  it("SHOULD select AND unselect, then link the selection in one request", () => {
    const { result } = setup();

    act(() => result.current.onToggle(candidate));
    act(() => result.current.onToggle({ ...candidate, groupId: "g2" }));
    act(() => result.current.onToggle({ ...candidate, groupId: "g2" }));
    act(() => result.current.onConfirm());

    expect(link.value.mutate).toHaveBeenCalledWith({
      id: "book-1",
      items: [{ groupId: "g1", groupType: "SINGLE" }],
    });
  });

  it("SHOULD go back to the booking after linking AND refresh the travel reads", () => {
    link.reset().withStatus("success");
    setup();

    expect(invalidateTravel).toHaveBeenCalled();
    expect(modalNavigation.replaceModal).toHaveBeenCalledWith(
      "travel_booking",
      {
        bookingId: "book-1",
        tripId: "trip-1",
      },
    );
  });

  it("SHOULD name a known refusal AND fall back to the generic one", () => {
    link.reset().withError(new TripRefused("BOOKING_LINK_LIMIT") as never);
    expect(setup().result.current.failureKey).toBe(
      "travel.booking.errors.BOOKING_LINK_LIMIT",
    );

    link.reset().withError();
    expect(setup().result.current.failureKey).toBe(
      "travel.booking.errors.generic",
    );
  });

  it("SHOULD report a failed load AND search", () => {
    query.reset().withError();
    const { result } = setup();

    expect(result.current.loadFailed).toBe(true);
    act(() => result.current.onQuery("taxi"));
    expect(result.current.q).toBe("taxi");
  });
});

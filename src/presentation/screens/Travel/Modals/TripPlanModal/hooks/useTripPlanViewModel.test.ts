import { router, useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useCases } from "@application/useCases";
import { TripRefused } from "@domain/entities/errors";
import { Trip, TripStatus } from "@domain/entities/travel/TripEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import { tripFixture } from "../../../mocks/fixtures";
import useTripPlanViewModel from "./useTripPlanViewModel";

jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn() },
  useLocalSearchParams: jest.fn(),
}));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@presentation/i18n", () => ({
  useTranslationLocale: () => ({ getLocale: () => ({ languageTag: "en-US" }) }),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    getTripUseCase: { execute: jest.fn(), uniqueName: "get" },
    updateTripUseCase: { execute: jest.fn(), uniqueName: "update" },
  },
}));

const trip = new UseQueryFixture<Trip>();
const update = new UseMutationFixture<unknown, unknown>();

function ideaFixture(overrides: Partial<Trip> = {}): Trip {
  return tripFixture({
    destinations: [
      { countryCode: "JP", id: "d-1", name: "Tokyo" },
      { countryCode: "JP", id: "d-2", name: "Kyoto" },
      { countryCode: "JP", id: "d-3", name: "Osaka" },
    ],
    endDate: undefined,
    estimate: {
      amount: 3800000,
      mode: "TOTAL" as never,
      perDay: 253333,
      perPerson: 1900000,
      total: 3800000,
    },
    id: "idea-1",
    idea: { durationDays: 15, placeCount: 12, whenMonth: 4, whenYear: 2028 },
    name: "Japan in spring",
    notes: "See the cherry blossoms",
    startDate: undefined,
    status: TripStatus.IDEA,
    ...overrides,
  });
}

function setup(overrides: Partial<Trip> = {}) {
  trip.reset().withData(ideaFixture(overrides));
  jest.mocked(useQuery).mockImplementation((() => trip.build()) as never);

  return renderHook(() => useTripPlanViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  update.reset();
  jest.mocked(useLocalSearchParams).mockReturnValue({ id: "idea-1" });
  jest.mocked(useMutation).mockImplementation((() => update.build()) as never);
});

describe("useTripPlanViewModel (spec 164 FR 14)", () => {
  it("SHOULD prefill from the idea when, duration, places, estimate AND note", () => {
    const { result } = setup();

    expect(result.current.startDate).toBe("2028-04-01");
    expect(result.current.endDate).toBe("2028-04-15");
    expect(result.current.days).toBe(15);
    expect(result.current.prefill).toMatchObject({
      days: 15,
      whenLabel: "April 2028",
    });
    expect(result.current.destinationsCount).toBe(3);
    expect(result.current.travelersCount).toBe(2);
    expect(result.current.placeCount).toBe(12);
    expect(result.current.estimateText).toBe("R$ 38,000");
    expect(result.current.hasNotes).toBe(true);
    expect(result.current.tripName).toBe("Japan in spring");
  });

  it("SHOULD prefill 7 days without a duration AND leave the dates empty without a month or when", () => {
    const noDuration = setup({
      idea: {
        durationDays: null,
        placeCount: 0,
        whenMonth: 4,
        whenYear: 2028,
      },
    });

    expect(noDuration.result.current.endDate).toBe("2028-04-07");
    expect(noDuration.result.current.days).toBe(7);

    const yearOnly = setup({
      idea: {
        durationDays: 15,
        placeCount: 0,
        whenMonth: null,
        whenYear: 2028,
      },
    });

    expect(yearOnly.result.current.startDate).toBeUndefined();
    expect(yearOnly.result.current.endDate).toBeUndefined();
    expect(yearOnly.result.current.prefill).toBeNull();
    expect(yearOnly.result.current.days).toBe(0);
  });

  it("SHOULD change the dates, keep the end on or after the start AND expose inline errors", () => {
    const { result } = setup();

    act(() => result.current.onStartChange(new Date(2028, 3, 20, 12)));
    expect(result.current.startDate).toBe("2028-04-20");
    expect(result.current.endDate).toBe("2028-04-20");

    act(() => result.current.onEndChange(new Date(2028, 3, 25, 12)));
    expect(result.current.endDate).toBe("2028-04-25");
    expect(result.current.days).toBe(6);

    act(() => result.current.onConfirm());

    expect(update.value.mutate).toHaveBeenCalledWith({
      endDate: "2028-04-25",
      id: "idea-1",
      startDate: "2028-04-20",
      status: TripStatus.PLANNING,
      today: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
    });
  });

  it("SHOULD refuse missing or inverted dates with inline errors and not call the API", () => {
    const empty = setup({
      idea: {
        durationDays: null,
        placeCount: 0,
        whenMonth: null,
        whenYear: null,
      },
    });

    act(() => empty.result.current.onConfirm());

    expect(update.value.mutate).not.toHaveBeenCalled();
    expect(empty.result.current.startErrorKey).toBe(
      "travel.idea.plan.datesRequired",
    );
    expect(empty.result.current.endErrorKey).toBe(
      "travel.idea.plan.datesRequired",
    );

    const invalid = setup();

    act(() => invalid.result.current.onStartChange(new Date(2028, 3, 20, 12)));
    act(() => invalid.result.current.onEndChange(new Date(2028, 3, 10, 12)));
    act(() => invalid.result.current.onConfirm());

    expect(update.value.mutate).not.toHaveBeenCalled();
    expect(invalid.result.current.endErrorKey).toBe(
      "travel.errors.TRIP_DATES_INVALID",
    );
  });

  it("SHOULD map a 422 TripRefused to its localized error", () => {
    update.withError(new TripRefused("TRIP_STATUS_NOT_ALLOWED") as never);

    const { result } = setup();

    expect(result.current.failureKey).toBe(
      "travel.errors.TRIP_STATUS_NOT_ALLOWED",
    );
  });

  it("SHOULD map a generic failure, refuse a too-long stay AND ignore empty date changes", () => {
    update.withError(new Error("boom") as never);

    const generic = setup();
    expect(generic.result.current.failureKey).toBe("travel.errors.generic");

    update.reset();
    const long = setup();
    act(() => long.result.current.onStartChange(new Date(2028, 3, 1, 12)));
    act(() => long.result.current.onEndChange(new Date(2029, 4, 1, 12)));
    act(() => long.result.current.onConfirm());
    expect(long.result.current.endErrorKey).toBe("travel.errors.TRIP_TOO_LONG");
    expect(update.value.mutate).not.toHaveBeenCalled();

    act(() => long.result.current.onStartChange(undefined));
    act(() => long.result.current.onEndChange(undefined));
    expect(long.result.current.startDate).toBe("2028-04-01");
    expect(long.result.current.endDate).toBe("2029-05-01");
  });

  it("SHOULD keep the end date when the start moves before it", () => {
    const { result } = setup();

    act(() => result.current.onStartChange(new Date(2028, 2, 20, 12)));

    expect(result.current.startDate).toBe("2028-03-20");
    expect(result.current.endDate).toBe("2028-04-15");
  });

  it("SHOULD close the modal, go to the trip detail AND refresh the travel data after planning", () => {
    jest.useFakeTimers();
    update.withStatus("success");
    setup();

    expect(invalidateTravel).toHaveBeenCalled();
    expect(modalNavigation.closeModal).toHaveBeenCalled();
    jest.runAllTimers();
    expect(router.push).toHaveBeenCalledWith({
      params: { id: "idea-1" },
      pathname: "/travel/trip/[id]",
    });
    jest.useRealTimers();
  });

  it("SHOULD expose loading, an error with retry AND close", async () => {
    trip.reset();
    jest.mocked(useQuery).mockImplementation((() => trip.build()) as never);
    trip.withIsFetching(true);

    const loading = renderHook(() => useTripPlanViewModel());

    expect(loading.result.current.isLoading).toBe(true);
    expect(loading.result.current.errorKey).toBeUndefined();

    trip.reset().withError();

    const failed = renderHook(() => useTripPlanViewModel());

    expect(failed.result.current.errorKey).toBe("travel.detail.error");
    await act(async () => failed.result.current.onRetry());
    expect(trip.value.refetch).toHaveBeenCalled();

    act(() => failed.result.current.onClose());
    expect(modalNavigation.closeModal).toHaveBeenCalled();
  });

  it("SHOULD call the API through the use case", async () => {
    setup();
    const { fetch } = jest.mocked(useQuery).mock.calls[0][0];

    jest
      .mocked(useCases.getTripUseCase.execute)
      .mockResolvedValue(ideaFixture());
    await fetch();

    expect(useCases.getTripUseCase.execute).toHaveBeenCalledWith({
      id: "idea-1",
      today: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
    });
  });
});

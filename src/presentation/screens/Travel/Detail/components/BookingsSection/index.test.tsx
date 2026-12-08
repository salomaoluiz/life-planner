import { router } from "expo-router";

import { fireEvent, render, screen } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";

import { bookingsPageFixture, tripFixture } from "../../../mocks/fixtures";
import travelTestIds from "../../../testIds";
import BookingsSection from "./";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@infrastructure/fetcher");
jest.mock("@infrastructure/clipboard", () => ({ copyText: jest.fn() }));
jest.mock("@presentation/i18n", () => ({
  ...jest.requireActual("@presentation/i18n"),
  useTranslationLocale: () => ({ getLocale: () => ({ languageTag: "en-US" }) }),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    getTripBookingsUseCase: { execute: jest.fn(), uniqueName: "bookings" },
  },
}));

const ids = travelTestIds.detail.bookings;
const summary = new UseQueryFixture<unknown>();

beforeEach(() => {
  jest.clearAllMocks();
  summary.reset().withData(bookingsPageFixture());
  jest.mocked(useQuery).mockImplementation((() => summary.build()) as never);
});

describe("BookingsSection (spec 151 FR 20)", () => {
  it("SHOULD show the counts line AND the preview cards", () => {
    render(<BookingsSection canWrite trip={tripFixture()} />);

    expect(screen.getByTestId(ids.section)).toBeTruthy();
    expect(screen.getByText(/travel\.bookings\.summary/)).toBeTruthy();
    expect(screen.getByText("Hotel Alfama Lisboa")).toBeTruthy();
  });

  it("SHOULD add a booking, open one AND see them all", () => {
    render(<BookingsSection canWrite trip={tripFixture()} />);

    fireEvent.press(screen.getByTestId(ids.add));
    fireEvent.press(screen.getByTestId(`${ids.section}.card.0`));
    fireEvent.press(screen.getByTestId(ids.seeAll));

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_booking_form",
      {
        tripId: "trip-1",
      },
    );
    expect(modalNavigation.openModal).toHaveBeenCalledWith("travel_booking", {
      bookingId: "book-1",
      tripId: "trip-1",
    });
    expect(router.push).toHaveBeenCalled();
  });

  it("SHOULD hide the add WHEN read only AND say there are no bookings", () => {
    summary.reset().withData(
      bookingsPageFixture({
        canWrite: false,
        items: [],
        preview: [],
        totals: { ...bookingsPageFixture().totals, count: 0 },
      }),
    );
    render(<BookingsSection canWrite trip={tripFixture()} />);

    expect(screen.queryByTestId(ids.add)).toBeNull();
    expect(screen.getByText("travel.bookings.emptySection")).toBeTruthy();
  });

  it("SHOULD offer to retry a failed read", () => {
    summary.reset().withError();
    render(<BookingsSection canWrite trip={tripFixture()} />);

    expect(screen.getByText("travel.bookings.retry")).toBeTruthy();
  });
});

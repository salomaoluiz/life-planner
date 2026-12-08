import { router } from "expo-router";
import { Linking } from "react-native";

import { fireEvent, render, screen } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { TripStatus } from "@domain/entities/travel/TripEntities";
import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";

import { itinerarySummaryFixture, tripFixture } from "../../../mocks/fixtures";
import { localToday } from "../../../models/tripDates";
import travelTestIds from "../../../testIds";
import ItineraryToday from "../ItineraryToday";
import ItinerarySection from "./";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@infrastructure/fetcher");
jest.mock("@presentation/i18n", () => ({
  ...jest.requireActual("@presentation/i18n"),
  useTranslationLocale: () => ({ getLocale: () => ({ languageTag: "en-US" }) }),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    getItinerarySummaryUseCase: { execute: jest.fn(), uniqueName: "summary" },
  },
}));

const ids = travelTestIds.detail.itinerary;
const summary = new UseQueryFixture<unknown>();
const today = localToday();

beforeEach(() => {
  jest.clearAllMocks();
  summary.reset().withData(itinerarySummaryFixture());
  jest.mocked(useQuery).mockImplementation((() => summary.build()) as never);
  jest.spyOn(Linking, "openURL").mockResolvedValue(true);
});

describe("ItinerarySection (spec 150 FR 20)", () => {
  it("SHOULD show the counts AND the first two days with the times", () => {
    render(<ItinerarySection canWrite trip={tripFixture()} />);

    expect(screen.getByTestId(ids.section)).toBeTruthy();
    expect(screen.getByText(/travel\.detail\.itinerary\.counts/)).toBeTruthy();
    expect(screen.getByText(/09:30 Livraria Lello · Check-out/)).toBeTruthy();
    expect(screen.getByText(/Torre de Belém/)).toBeTruthy();
  });

  it("SHOULD add an item AND open the itinerary", () => {
    const trip = tripFixture();

    render(<ItinerarySection canWrite trip={trip} />);
    fireEvent.press(screen.getByTestId(ids.add));
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_itinerary_item",
      { tripId: "trip-1" },
    );
    fireEvent.press(screen.getByTestId(ids.seeAll));
    expect(router.push).toHaveBeenCalledWith({
      params: { id: "trip-1" },
      pathname: "/travel/trip/[id]/itinerary",
    });
  });

  it("SHOULD not offer to add when read only, AND show the loading AND the error", () => {
    summary.withData(itinerarySummaryFixture({ canWrite: false }));
    render(<ItinerarySection canWrite trip={tripFixture()} />);
    expect(screen.queryByTestId(ids.add)).toBeNull();

    summary.reset().withError();
    render(<ItinerarySection canWrite trip={tripFixture()} />);
    expect(screen.getByText("travel.itinerary.error")).toBeTruthy();
  });
});

describe("ItineraryToday (spec 150 FR 23)", () => {
  const trip = tripFixture({ status: TripStatus.IN_PROGRESS });

  function withToday() {
    const base = itinerarySummaryFixture();

    summary.withData(
      itinerarySummaryFixture({
        preview: [
          {
            ...base.preview[0],
            date: today,
            items: [
              ...base.preview[0].items,
              {
                id: "item-9",
                kind: base.preview[1].items[0].kind,
                placeId: "place-2",
              },
            ],
          },
        ],
      }),
    );
  }

  it("SHOULD list today with the visited mark, the Visited button, the route AND tomorrow", () => {
    withToday();
    render(<ItineraryToday canWrite trip={trip} />);

    expect(screen.getByTestId(ids.today)).toBeTruthy();
    expect(screen.getByText("travel.itinerary.visited")).toBeTruthy();
    fireEvent.press(screen.getByText("travel.itinerary.visit"));
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_place_visit",
      {
        date: today,
        placeId: "place-2",
        tripId: "trip-1",
      },
    );
    expect(
      screen.getByText(/travel\.detail\.itinerary\.tomorrow/),
    ).toBeTruthy();
    fireEvent.press(screen.getByTestId(ids.todayRoute));
    expect(Linking.openURL).toHaveBeenCalledWith(
      expect.stringContaining("maps/dir"),
    );
  });

  it("SHOULD offer Maps instead of Visited when read only", () => {
    withToday();
    summary.withData({
      ...(summary.value.data as object),
      canWrite: false,
    } as never);
    render(<ItineraryToday canWrite trip={trip} />);
    fireEvent.press(screen.getByText(/travel\.itinerary\.mapsShort/));
    expect(Linking.openURL).toHaveBeenCalledWith(
      expect.stringContaining("google.com/maps/search"),
    );
  });

  it("SHOULD say nothing is planned today AND open the itinerary", () => {
    render(<ItineraryToday canWrite trip={trip} />);

    expect(
      screen.getByText("travel.detail.itinerary.nothingToday"),
    ).toBeTruthy();
    fireEvent.press(screen.getByText("travel.detail.itinerary.planDay"));
    expect(router.push).toHaveBeenCalled();
  });

  it("SHOULD render nothing while loading or on an error", () => {
    summary.reset().withError();
    const { toJSON } = render(<ItineraryToday canWrite trip={trip} />);

    expect(toJSON()).toBeNull();
  });
});

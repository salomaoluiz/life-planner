import { useLocalSearchParams } from "expo-router";
import { Linking } from "react-native";

import { fireEvent, render, screen } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import * as theme from "@presentation/theme";

import { itineraryFixture, tripFixture } from "../mocks/fixtures";
import travelTestIds from "../testIds";
import TravelItinerary from "./";

jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn() },
  useLocalSearchParams: jest.fn(),
}));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@application/useCases", () => ({
  useCases: {
    createItineraryItemUseCase: { execute: jest.fn(), uniqueName: "schedule" },
    deleteItineraryItemUseCase: { execute: jest.fn(), uniqueName: "remove" },
    getItineraryUseCase: { execute: jest.fn(), uniqueName: "itinerary" },
    getTripUseCase: { execute: jest.fn(), uniqueName: "trip" },
    reorderItineraryDayUseCase: { execute: jest.fn(), uniqueName: "reorder" },
  },
}));
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const ids = travelTestIds.itinerary;
const trip = new UseQueryFixture<unknown>();
const page = new UseQueryFixture<unknown>();
const schedule = new UseMutationFixture<unknown, unknown>();
const remove = new UseMutationFixture<unknown, unknown>();
const reorder = new UseMutationFixture<unknown, unknown>();

function setup(breakpoint: "compact" | "expanded" = "expanded") {
  jest.spyOn(theme, "useBreakpoint").mockReturnValue(breakpoint);
  render(<TravelItinerary />);
}

beforeEach(() => {
  jest.clearAllMocks();
  trip.reset().withData(tripFixture());
  page.reset().withData(itineraryFixture());
  schedule.reset();
  remove.reset();
  reorder.reset();
  jest.mocked(useLocalSearchParams).mockReturnValue({ id: "trip-1" });
  jest
    .mocked(useQuery)
    .mockImplementation((({ cacheKey }: { cacheKey: string[] }) =>
      cacheKey[1] === "trip" ? trip.build() : page.build()) as never);
  jest.mocked(useMutation).mockImplementation(((props: {
    cacheKey: string[];
  }) => {
    if (props.cacheKey[0] === "schedule") {
      return schedule.build();
    }

    return props.cacheKey[0] === "remove" ? remove.build() : reorder.build();
  }) as never);
  jest.spyOn(Linking, "openURL").mockResolvedValue(true);
});

describe("Itinerary screen (spec 150)", () => {
  it("SHOULD show every day with its items, the to schedule panel AND the outside group", () => {
    setup();

    expect(screen.getByTestId(ids.day(1))).toBeTruthy();
    expect(screen.getByTestId(ids.day(3))).toBeTruthy();
    expect(screen.getByText("Livraria Lello")).toBeTruthy();
    expect(screen.getByText("Check-out")).toBeTruthy();
    expect(screen.getByText("09:30")).toBeTruthy();
    expect(screen.getByText("Time Out Market")).toBeTruthy();
    expect(screen.getByText("Late lunch")).toBeTruthy();
    expect(screen.getByText("travel.itinerary.freeDay")).toBeTruthy();
    expect(screen.getByText("travel.itinerary.visited")).toBeTruthy();
  });

  it("SHOULD schedule a place on the picked day, remove an item AND open the modals", () => {
    setup();

    fireEvent.press(screen.getByTestId(ids.todoTarget(2)));
    fireEvent.press(screen.getByTestId(ids.todoPlaceSchedule(0)));
    expect(schedule.value.mutate).toHaveBeenCalledWith({
      day: "2027-04-13",
      kind: "PLACE",
      placeId: "place-3",
      tripId: "trip-1",
    });
    fireEvent.press(screen.getByTestId(ids.dayItemRemove(1, 0)));
    expect(remove.value.mutate).toHaveBeenCalledWith("item-1");
    fireEvent.press(screen.getByTestId(ids.add));
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_itinerary_item",
      { day: undefined, tripId: "trip-1" },
    );
    fireEvent.press(screen.getByTestId(ids.dayEdit(1)));
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_itinerary_day",
      { date: "2027-04-12", tripId: "trip-1" },
    );
    fireEvent.press(screen.getByTestId(ids.dayAdd(2)));
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_itinerary_item",
      { day: "2027-04-13", tripId: "trip-1" },
    );
  });

  it("SHOULD mark a place visited from the itinerary AND open the item menu actions", () => {
    setup();

    fireEvent.press(screen.getByTestId(ids.dayItemVisit(2, 0)));
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_place_visit",
      {
        date: "2027-04-13",
        placeId: "place-2",
        tripId: "trip-1",
      },
    );
    fireEvent.press(screen.getByTestId(ids.dayItemMenu(1, 0)));
    fireEvent.press(screen.getByTestId(`${ids.dayItemMenu(1, 0)}.down`));
    expect(reorder.value.mutate).toHaveBeenCalledWith({
      date: "2027-04-12",
      itemIds: ["item-2", "item-1"],
      tripId: "trip-1",
    });
  });

  it("SHOULD show a day at a time with a strip on the phone", () => {
    setup("compact");

    // No floating button: the header "+ Item" is there on the phone too.
    expect(screen.getByTestId(ids.add)).toBeTruthy();
    expect(screen.getByTestId(ids.day(1))).toBeTruthy();
    fireEvent.press(screen.getByTestId(ids.dayTab(2)));
    expect(screen.getByText("Torre de Belém")).toBeTruthy();
    fireEvent.press(screen.getByTestId(ids.todo));
    expect(screen.getByText("Time Out Market")).toBeTruthy();
    fireEvent.press(screen.getByTestId(ids.todoPlaceSchedule(0)));
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_day_picker",
      {
        placeId: "place-3",
        tripId: "trip-1",
      },
    );
  });

  it("SHOULD show the empty state, the error AND hide the writes when read only", () => {
    page.withData(
      itineraryFixture({
        counts: { days: 3, items: 0, outside: 0, planned: 0, toSchedule: 0 },
        days: [],
        outside: [],
        places: [],
        toSchedule: [],
      }),
    );
    setup();
    expect(screen.getByTestId(ids.empty)).toBeTruthy();
  });

  it("SHOULD show the error with a retry", () => {
    page.reset().withError();
    setup();
    expect(screen.getByTestId(ids.error)).toBeTruthy();
  });

  it("SHOULD not offer the writes of a read only trip", () => {
    trip.withData(tripFixture({ readOnly: true }));
    setup();

    expect(screen.queryByTestId(ids.add)).toBeNull();
    expect(screen.queryByTestId(ids.dayEdit(1))).toBeNull();
    expect(screen.getByText("travel.itinerary.readOnly")).toBeTruthy();
  });
});

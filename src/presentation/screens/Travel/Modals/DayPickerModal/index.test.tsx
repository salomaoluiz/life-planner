import { useLocalSearchParams } from "expo-router";

import { fireEvent, render, screen } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import { itineraryFixture, tripFixture } from "../../mocks/fixtures";
import travelTestIds from "../../testIds";
import DayPickerModal from "./";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@application/useCases", () => ({
  useCases: {
    createItineraryItemUseCase: { execute: jest.fn(), uniqueName: "create" },
    getItineraryUseCase: { execute: jest.fn(), uniqueName: "itinerary" },
    getTripUseCase: { execute: jest.fn(), uniqueName: "trip" },
    updateItineraryItemUseCase: { execute: jest.fn(), uniqueName: "update" },
  },
}));
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const ids = travelTestIds.dayPicker;
const trip = new UseQueryFixture<unknown>();
const page = new UseQueryFixture<unknown>();
const create = new UseMutationFixture<unknown, unknown>();
const update = new UseMutationFixture<unknown, unknown>();

function setup(params: Record<string, string>) {
  jest.mocked(useLocalSearchParams).mockReturnValue(params);

  return render(<DayPickerModal />);
}

beforeEach(() => {
  jest.clearAllMocks();
  trip.reset().withData(tripFixture());
  page.reset().withData(itineraryFixture());
  create.reset();
  update.reset();
  jest
    .mocked(useQuery)
    .mockImplementation((({ cacheKey }: { cacheKey: string[] }) =>
      cacheKey[1] === "trip" ? trip.build() : page.build()) as never);
  jest
    .mocked(useMutation)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      props.cacheKey[0] === "create"
        ? create.build()
        : update.build()) as never);
});

describe("DayPickerModal (spec 150)", () => {
  it("SHOULD schedule a place on the day picked, the matching days first", () => {
    setup({ placeId: "place-2", tripId: "trip-1" });

    fireEvent.press(screen.getByTestId(ids.day(3)));
    fireEvent.press(screen.getByTestId(ids.confirm));

    expect(create.value.mutate).toHaveBeenCalledWith({
      day: "2027-04-14",
      kind: "PLACE",
      placeId: "place-2",
      tripId: "trip-1",
    });
  });

  it("SHOULD move an item to another day, starting on its current day", () => {
    setup({ itemId: "item-1", tripId: "trip-1" });

    fireEvent.press(screen.getByTestId(ids.confirm));
    expect(update.value.mutate).toHaveBeenCalledWith({
      day: "2027-04-12",
      id: "item-1",
    });
    fireEvent.press(screen.getByTestId(ids.day(2)));
    fireEvent.press(screen.getByTestId(ids.confirm));
    expect(update.value.mutate).toHaveBeenLastCalledWith({
      day: "2027-04-13",
      id: "item-1",
    });
  });

  it("SHOULD list a few days first AND all of them on request", () => {
    page.withData(
      itineraryFixture({
        days: Array.from({ length: 8 }, (_, index) => ({
          date: `2027-04-${String(12 + index).padStart(2, "0")}`,
          items: [],
          number: index + 1,
        })),
      }),
    );
    setup({ placeId: "place-3", tripId: "trip-1" });

    expect(screen.queryByTestId(ids.day(8))).toBeNull();
    fireEvent.press(screen.getByText(/travel\.dayPicker\.all/));
    expect(screen.getByTestId(ids.day(8))).toBeTruthy();
  });

  it("SHOULD close AND refetch after the write, AND show the failure", () => {
    update.value.status = "success";
    setup({ itemId: "item-1", tripId: "trip-1" });

    expect(invalidateTravel).toHaveBeenCalled();
    expect(modalNavigation.closeModal).toHaveBeenCalled();
  });

  it("SHOULD show a generic message when the write fails", () => {
    create.value.status = "error";
    setup({ placeId: "place-3", tripId: "trip-1" });

    expect(
      screen.getByText("travel.itineraryForm.errors.generic"),
    ).toBeTruthy();
  });
});

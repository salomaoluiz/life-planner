import { useLocalSearchParams } from "expo-router";

import { fireEvent, render, screen } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import { itineraryFixture, tripFixture } from "../../mocks/fixtures";
import travelTestIds from "../../testIds";
import ItineraryDayModal from "./";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@application/useCases", () => ({
  useCases: {
    getItineraryUseCase: { execute: jest.fn(), uniqueName: "itinerary" },
    getTripUseCase: { execute: jest.fn(), uniqueName: "trip" },
    setItineraryDayUseCase: { execute: jest.fn(), uniqueName: "save" },
  },
}));
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const ids = travelTestIds.itineraryDay;
const trip = new UseQueryFixture<unknown>();
const page = new UseQueryFixture<unknown>();
const save = new UseMutationFixture<unknown, unknown>();

function setup(date = "2027-04-12") {
  jest.mocked(useLocalSearchParams).mockReturnValue({ date, tripId: "trip-1" });

  return render(<ItineraryDayModal />);
}

beforeEach(() => {
  jest.clearAllMocks();
  trip.reset().withData(tripFixture());
  page.reset().withData(itineraryFixture());
  save.reset();
  jest
    .mocked(useQuery)
    .mockImplementation((({ cacheKey }: { cacheKey: string[] }) =>
      cacheKey[1] === "trip" ? trip.build() : page.build()) as never);
  jest.mocked(useMutation).mockImplementation((() => save.build()) as never);
});

describe("ItineraryDayModal (spec 150)", () => {
  it("SHOULD start from the city AND the title of the day AND save them", () => {
    setup();

    expect(screen.getByTestId(ids.title).props.value).toBe("Arrival");
    fireEvent.changeText(screen.getByTestId(ids.title), " Belém ");
    fireEvent.press(screen.getByTestId(ids.save));

    expect(save.value.mutate).toHaveBeenCalledWith({
      date: "2027-04-12",
      destinationId: "d-1",
      title: "Belém",
      tripId: "trip-1",
    });
  });

  it("SHOULD send both empty to remove the settings of a day", () => {
    setup("2027-04-14");

    fireEvent.press(screen.getByTestId(ids.save));
    expect(save.value.mutate).toHaveBeenCalledWith({
      date: "2027-04-14",
      destinationId: null,
      title: null,
      tripId: "trip-1",
    });
  });

  it("SHOULD close AND refetch after the save, AND show the failure", () => {
    save.value.status = "success";
    setup();
    expect(invalidateTravel).toHaveBeenCalled();
    expect(modalNavigation.closeModal).toHaveBeenCalled();
  });

  it("SHOULD show the failure AND cancel", () => {
    save.value.status = "error";
    setup();

    expect(screen.getByTestId(ids.error)).toBeTruthy();
    fireEvent.press(screen.getByTestId(ids.cancel));
    expect(modalNavigation.closeModal).toHaveBeenCalled();
  });
});

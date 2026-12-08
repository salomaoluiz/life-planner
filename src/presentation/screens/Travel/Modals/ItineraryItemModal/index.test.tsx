import { useLocalSearchParams } from "expo-router";

import { act, fireEvent, render, screen } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { TripRefused } from "@domain/entities/errors";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import * as theme from "@presentation/theme";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import { itineraryFixture, tripFixture } from "../../mocks/fixtures";
import travelTestIds from "../../testIds";
import ItineraryItemModal from "./";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@application/useCases", () => ({
  useCases: {
    createItineraryItemUseCase: { execute: jest.fn(), uniqueName: "create" },
    deleteItineraryItemUseCase: { execute: jest.fn(), uniqueName: "remove" },
    getItineraryUseCase: { execute: jest.fn(), uniqueName: "itinerary" },
    getTripUseCase: { execute: jest.fn(), uniqueName: "trip" },
    updateItineraryItemUseCase: { execute: jest.fn(), uniqueName: "update" },
  },
}));
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const ids = travelTestIds.itineraryForm;
const trip = new UseQueryFixture<unknown>();
const page = new UseQueryFixture<unknown>();
const create = new UseMutationFixture<unknown, unknown>();
const update = new UseMutationFixture<unknown, unknown>();
const remove = new UseMutationFixture<unknown, unknown>();

function setup(
  params: Record<string, string> = { tripId: "trip-1" },
  breakpoint: "compact" | "expanded" = "expanded",
) {
  jest.mocked(useLocalSearchParams).mockReturnValue(params);
  jest.spyOn(theme, "useBreakpoint").mockReturnValue(breakpoint);

  return render(<ItineraryItemModal />);
}

beforeEach(() => {
  jest.clearAllMocks();
  trip.reset().withData(tripFixture());
  page.reset().withData(itineraryFixture());
  create.reset();
  update.reset();
  remove.reset();
  jest
    .mocked(useQuery)
    .mockImplementation((({ cacheKey }: { cacheKey: string[] }) =>
      cacheKey[1] === "trip" ? trip.build() : page.build()) as never);
  jest.mocked(useMutation).mockImplementation(((props: {
    cacheKey: string[];
  }) => {
    if (props.cacheKey[0] === "create") {
      return create.build();
    }

    return props.cacheKey[0] === "update" ? update.build() : remove.build();
  }) as never);
});

describe("ItineraryItemModal (spec 150)", () => {
  it("SHOULD create a place item on the day of the form with the time typed", () => {
    setup({ day: "2027-04-13", tripId: "trip-1" });

    fireEvent.press(screen.getByTestId(ids.placeOption(0)));
    fireEvent.changeText(screen.getByTestId(ids.start), "1030");
    fireEvent.changeText(screen.getByTestId(ids.end), "1130");
    fireEvent.changeText(screen.getByTestId(ids.notes), " tickets ");
    fireEvent.press(screen.getByTestId(ids.save));

    expect(create.value.mutate).toHaveBeenCalledWith({
      day: "2027-04-13",
      endTime: "11:30",
      kind: "PLACE",
      notes: "tickets",
      placeId: "place-3",
      startTime: "10:30",
      tripId: "trip-1",
    });
  });

  it("SHOULD create a free item with a title AND refuse an empty form or a bad time", () => {
    setup();

    fireEvent.press(screen.getByTestId(ids.save));
    expect(create.value.mutate).not.toHaveBeenCalled();

    fireEvent.press(screen.getByTestId(`${ids.kind}-note`));
    fireEvent.changeText(screen.getByTestId(ids.title), "Check-out");
    fireEvent.changeText(screen.getByTestId(ids.start), "1100");
    fireEvent.changeText(screen.getByTestId(ids.end), "1000");
    fireEvent.press(screen.getByTestId(ids.save));
    expect(create.value.mutate).not.toHaveBeenCalled();

    fireEvent.changeText(screen.getByTestId(ids.end), "1200");
    fireEvent.press(screen.getByTestId(ids.save));
    expect(create.value.mutate).toHaveBeenCalledWith({
      day: "2027-04-12",
      endTime: "12:00",
      kind: "NOTE",
      notes: null,
      startTime: "11:00",
      title: "Check-out",
      tripId: "trip-1",
    });
  });

  it("SHOULD edit an item in place, sending only the day when it changed", () => {
    setup({ itemId: "item-2", tripId: "trip-1" });

    expect(screen.getByTestId(ids.title).props.value).toBe("Check-out");
    fireEvent.changeText(screen.getByTestId(ids.title), "Late check-out");
    fireEvent.press(screen.getByTestId(ids.save));

    expect(update.value.mutate).toHaveBeenCalledWith({
      endTime: null,
      id: "item-2",
      notes: null,
      startTime: null,
      title: "Late check-out",
    });
  });

  it("SHOULD delete the item after the confirmation", () => {
    setup({ itemId: "item-2", tripId: "trip-1" });

    fireEvent.press(screen.getByTestId(ids.delete));
    fireEvent.press(screen.getByTestId(`${ids.deleteConfirm}-confirm`));
    expect(remove.value.mutate).toHaveBeenCalledWith("item-2");
  });

  it("SHOULD close AND refetch after a write, AND translate a refusal", () => {
    create.value.status = "success";
    setup();
    expect(invalidateTravel).toHaveBeenCalled();
    expect(modalNavigation.closeModal).toHaveBeenCalled();
  });

  it("SHOULD show the translated refusal of the API", () => {
    create.value.error = new TripRefused("ITINERARY_DAY_LIMIT");
    setup();

    expect(screen.getByTestId(ids.error)).toBeTruthy();
    act(() => undefined);
  });

  it("SHOULD say when the item to edit is gone, AND keep the note behind + Note on the phone", () => {
    setup({ itemId: "missing", tripId: "trip-1" });
    expect(screen.getByText("travel.itinerary.error")).toBeTruthy();
  });

  it("SHOULD open the place form from the picker", () => {
    setup();

    fireEvent.press(screen.getByText("travel.itineraryForm.newPlace"));
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_place_form",
      {
        tripId: "trip-1",
      },
    );
  });

  it("SHOULD hide the note field behind + Note on the phone", () => {
    setup({ tripId: "trip-1" }, "compact");

    expect(screen.queryByTestId(ids.notes)).toBeNull();
    fireEvent.press(screen.getByText("travel.itineraryForm.notesAdd"));
    expect(screen.getByTestId(ids.notes)).toBeTruthy();
  });
});

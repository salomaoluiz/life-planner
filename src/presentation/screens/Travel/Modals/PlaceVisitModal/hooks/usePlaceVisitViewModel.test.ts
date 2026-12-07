import { useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import { placesPageFixture, tripFixture } from "../../../mocks/fixtures";
import usePlaceVisitViewModel from "./usePlaceVisitViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@application/useCases", () => ({
  useCases: {
    getTripPlacesUseCase: { execute: jest.fn() },
    getTripUseCase: { execute: jest.fn() },
    setPlaceVisitUseCase: { execute: jest.fn(), uniqueName: "visit" },
  },
}));

const trip = new UseQueryFixture<unknown>();
const places = new UseQueryFixture<unknown>();
const save = new UseMutationFixture<unknown, unknown>();

function setup() {
  jest
    .mocked(useQuery)
    .mockImplementation((({ cacheKey }: { cacheKey: string[] }) =>
      cacheKey[1] === "trip" ? trip.build() : places.build()) as never);

  return renderHook(() => usePlaceVisitViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  trip
    .reset()
    .withData(tripFixture({ endDate: "2020-04-26", startDate: "2020-04-12" }));
  places.reset().withData(placesPageFixture());
  save.reset();
  jest
    .mocked(useLocalSearchParams)
    .mockReturnValue({ placeId: "place-1", tripId: "trip-1" });
  jest.mocked(useMutation).mockReturnValue(save.build() as never);
});

describe("usePlaceVisitViewModel (spec 149)", () => {
  it("SHOULD propose the end date WHEN the trip is over AND name the place", () => {
    const { result } = setup();

    expect(result.current.name).toBe("Livraria Lello");
    expect(result.current.date.getFullYear()).toBe(2020);
    expect(result.current.date.getMonth()).toBe(3);
    expect(result.current.date.getDate()).toBe(26);
  });

  it("SHOULD save the date, the stars AND the recommendation", () => {
    const { result } = setup();

    act(() => result.current.onDateChange(new Date(2027, 3, 14, 12)));
    act(() => result.current.onRatingPress(4));
    act(() => result.current.onRecommendChange("yes"));
    act(() => result.current.onSave());

    expect(save.value.mutate).toHaveBeenCalledWith({
      id: "place-1",
      rating: 4,
      recommend: true,
      visitedOn: "2027-04-14",
    });
  });

  it("SHOULD clear the rating when the chosen star is pressed again AND send no opinion as null", () => {
    const { result } = setup();

    act(() => result.current.onRatingPress(3));
    act(() => result.current.onRatingPress(3));
    act(() => result.current.onRecommendChange("no"));
    act(() => result.current.onSave());

    expect(save.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({ rating: null, recommend: false }),
    );

    act(() => result.current.onRecommendChange("none"));
    act(() => result.current.onSave());
    expect(save.value.mutate).toHaveBeenLastCalledWith(
      expect.objectContaining({ recommend: null }),
    );
  });

  it("SHOULD ignore an empty date, close after saving AND show a failure", () => {
    const { rerender, result } = setup();

    act(() => result.current.onDateChange(undefined));
    expect(result.current.date.getFullYear()).toBe(2020);

    save.value.status = "success";
    jest.mocked(useMutation).mockReturnValue(save.build() as never);
    rerender({});
    expect(invalidateTravel).toHaveBeenCalled();
    expect(modalNavigation.closeModal).toHaveBeenCalled();

    save.value.status = "error";
    jest.mocked(useMutation).mockReturnValue(save.build() as never);
    rerender({});
    expect(result.current.failed).toBe(true);
  });
});

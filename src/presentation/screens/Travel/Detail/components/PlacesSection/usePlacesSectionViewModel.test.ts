import { router } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";

import { placesPageFixture, tripFixture } from "../../../mocks/fixtures";
import usePlacesSectionViewModel from "./usePlacesSectionViewModel";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@infrastructure/fetcher");
jest.mock("@application/useCases", () => ({
  useCases: { getTripPlacesUseCase: { execute: jest.fn() } },
}));

const places = new UseQueryFixture<unknown>();

function setup(canWrite = true) {
  jest.mocked(useQuery).mockImplementation((() => places.build()) as never);

  return renderHook(() => usePlacesSectionViewModel(tripFixture(), canWrite));
}

beforeEach(() => {
  jest.clearAllMocks();
  places.reset().withData(placesPageFixture());
});

describe("usePlacesSectionViewModel (spec 149)", () => {
  it("SHOULD list the places with their category AND destination name", () => {
    const { result } = setup();

    expect(result.current.rows).toHaveLength(3);
    expect(result.current.rows[0]).toMatchObject({ destination: "Porto" });
    expect(result.current.rows[0].category?.name).toBe("Food");
    expect(result.current.counts.total).toBe(3);
    expect(result.current.canWrite).toBe(true);
  });

  it("SHOULD open the form AND the places screen", () => {
    const { result } = setup();

    act(() => result.current.onAdd());
    act(() => result.current.onSeeAll());

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_place_form",
      {
        tripId: "trip-1",
      },
    );
    expect(router.push).toHaveBeenCalledWith({
      params: { id: "trip-1" },
      pathname: "/travel/trip/[id]/places",
    });
  });

  it("SHOULD have no add button WHEN the trip is read only", () => {
    expect(setup(false).result.current.canWrite).toBe(false);
  });

  it("SHOULD say empty, loading and error", () => {
    places.reset().withData(
      placesPageFixture({
        counts: { must: 0, total: 0, visited: 0 },
        items: [],
      }),
    );
    expect(setup().result.current.isEmpty).toBe(true);

    places.reset().withIsFetching(true);
    expect(setup().result.current.isLoading).toBe(true);

    places.reset().withError();
    expect(setup().result.current.errorKey).toBe("travel.places.error");
  });
});

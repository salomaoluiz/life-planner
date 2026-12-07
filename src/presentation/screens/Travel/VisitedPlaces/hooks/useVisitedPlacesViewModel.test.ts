import { router } from "expo-router";

import { act, renderHook } from "@tests";

import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";

import { visitedPlaceFixture } from "../../mocks/fixtures";
import useVisitedPlacesViewModel from "./useVisitedPlacesViewModel";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@infrastructure/fetcher");
jest.mock("@presentation/i18n", () => ({
  useTranslationLocale: () => ({ getLocale: () => ({ languageTag: "en-US" }) }),
}));
jest.mock("@application/useCases", () => ({
  useCases: { getVisitedPlacesUseCase: { execute: jest.fn() } },
}));

const visited = new UseQueryFixture<unknown>();

function page(nextCursor: null | string = null) {
  return {
    categories: [
      {
        archived: false,
        color: "#E8590C",
        icon: "food",
        id: "cat-1",
        name: "Food",
      },
    ],
    items: [
      visitedPlaceFixture({ id: "a" }),
      visitedPlaceFixture({ destinationName: "", id: "b", tripId: "trip-2" }),
      visitedPlaceFixture({
        countryCode: "ES",
        destinationName: "Madrid",
        id: "c",
      }),
    ],
    nextCursor,
  };
}

function setup() {
  jest.mocked(useQuery).mockReturnValue(visited.build() as never);

  return renderHook(() => useVisitedPlacesViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  visited.reset().withData(page());
});

describe("useVisitedPlacesViewModel (spec 149)", () => {
  it("SHOULD group by country, then destination AND count places and trips", () => {
    const { result } = setup();

    expect(
      result.current.groups.map((group) => [
        group.country,
        group.destinations.map((item) => [item.name, item.places.length]),
      ]),
    ).toEqual([
      [
        "PT",
        [
          ["Porto", 1],
          ["", 1],
        ],
      ],
      ["ES", [["Madrid", 1]]],
    ]);
    expect(result.current.total).toBe(3);
    expect(result.current.trips).toBe(2);
    expect(result.current.countryLabel("PT")).toBe("Portugal");
    expect(result.current.categories.map((item) => item.key)).toEqual(["food"]);
    expect(result.current.hasMore).toBe(false);
  });

  it("SHOULD send the filters to the server AND open a place in its trip", async () => {
    const { result } = setup();

    act(() => result.current.onCategory("food"));
    act(() => result.current.onRating(4));
    act(() => result.current.onRecommendedToggle());
    act(() => result.current.onQuery("lello"));
    expect(result.current.hasFilters).toBe(true);

    const calls = jest.mocked(useQuery).mock.calls;
    const { useCases } = jest.requireMock("@application/useCases");

    await calls[calls.length - 1][0].fetch();
    expect(useCases.getVisitedPlacesUseCase.execute).toHaveBeenCalledWith({
      categoryKey: "food",
      minRating: 4,
      q: "lello",
      recommended: true,
    });

    act(() => result.current.onOpen(visitedPlaceFixture({ id: "a" })));
    expect(router.push).toHaveBeenCalledWith({
      params: { id: "trip-1", placeId: "a" },
      pathname: "/travel/trip/[id]/places",
    });
  });

  it("SHOULD load the next page behind the cursor AND ignore the button without one", async () => {
    visited.reset().withData(page("next"));
    const { result } = setup();
    const { useCases } = jest.requireMock("@application/useCases");

    useCases.getVisitedPlacesUseCase.execute.mockResolvedValue({
      categories: [],
      items: [visitedPlaceFixture({ id: "d" })],
      nextCursor: null,
    });
    expect(result.current.hasMore).toBe(true);
    await act(async () => result.current.onLoadMore());

    expect(useCases.getVisitedPlacesUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ cursor: "next" }),
    );
    expect(result.current.total).toBe(4);
    expect(result.current.hasMore).toBe(false);

    useCases.getVisitedPlacesUseCase.execute.mockClear();
    await act(async () => result.current.onLoadMore());
    expect(useCases.getVisitedPlacesUseCase.execute).not.toHaveBeenCalled();
  });

  it("SHOULD report a failed read AND load while nothing came yet", () => {
    visited.reset().withError();
    expect(setup().result.current.errorKey).toBe("travel.visited.error");

    visited.reset().withIsFetching(true);
    expect(setup().result.current.isLoading).toBe(true);
  });
});

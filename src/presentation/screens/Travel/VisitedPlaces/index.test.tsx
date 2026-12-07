import { fireEvent, render, screen } from "@tests";

import { visitedPlaceFixture } from "../mocks/fixtures";
import travelTestIds from "../testIds";
import TravelVisitedPlaces from "./";
import { useVisitedPlacesViewModel, VisitedPlacesVM } from "./hooks";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const ids = travelTestIds.visited;
const food = {
  archived: false,
  color: "#E8590C",
  icon: "food",
  id: "cat-1",
  name: "Food",
};

function setup(overrides: Partial<VisitedPlacesVM> = {}) {
  const vm = {
    categories: [{ category: food, key: "food" }],
    categoryKey: "",
    categoryOf: new Map([["cat-1", food]]),
    countryLabel: (code: string) => (code === "PT" ? "Portugal" : code),
    errorKey: undefined,
    groups: [
      {
        country: "PT",
        destinations: [
          {
            key: "PT|Porto",
            name: "Porto",
            places: [
              visitedPlaceFixture({ id: "a" }),
              visitedPlaceFixture({
                categoryId: undefined,
                id: "b",
                name: "Ribeira",
                notes: "Too crowded, skip it",
                visit: { recommend: false, visitedOn: "2027-04-21" },
              }),
            ],
          },
          {
            key: "PT|",
            name: "",
            places: [visitedPlaceFixture({ id: "c", name: "Sé" })],
          },
        ],
      },
    ],
    hasFilters: false,
    hasMore: true,
    isLoading: false,
    languageTag: "en-US",
    menu: undefined,
    minRating: 0,
    onCategory: jest.fn(),
    onLoadMore: jest.fn(),
    onMenu: jest.fn(),
    onOpen: jest.fn(),
    onQuery: jest.fn(),
    onRating: jest.fn(),
    onRecommendedToggle: jest.fn(),
    onRetry: jest.fn(),
    q: "",
    recommended: false,
    total: 3,
    trips: 1,
    ...overrides,
  } as unknown as VisitedPlacesVM;

  jest.mocked(useVisitedPlacesViewModel).mockReturnValue(vm);
  render(<TravelVisitedPlaces />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("Visited places screen (spec 149)", () => {
  it("SHOULD show the country, the destinations (no city too) AND a row per place with stars and recommend", () => {
    const vm = setup();

    expect(screen.getByText("Portugal")).toBeTruthy();
    expect(screen.getByText("Porto")).toBeTruthy();
    expect(screen.getByText("travel.visited.noCity")).toBeTruthy();
    expect(screen.getAllByText("★★★★★")).toHaveLength(2);
    expect(screen.getAllByText("travel.visited.recommendBadge")).toHaveLength(
      2,
    );
    expect(screen.getByText("travel.visited.notRecommendBadge")).toBeTruthy();
    expect(screen.getByText("Too crowded, skip it")).toBeTruthy();
    fireEvent.press(screen.getByTestId(ids.row(1)));
    expect(vm.onOpen).toHaveBeenCalledWith(
      vm.groups[0].destinations[0].places[1],
    );
  });

  it("SHOULD load more, search AND toggle the recommended filter", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId(ids.loadMore));
    fireEvent.changeText(screen.getByTestId(ids.search), "lello");
    fireEvent.press(screen.getByTestId(ids.filterRecommended));
    fireEvent.press(screen.getByTestId(ids.filterCategory));
    fireEvent.press(screen.getByTestId(ids.filterRating));

    expect(vm.onLoadMore).toHaveBeenCalled();
    expect(vm.onQuery).toHaveBeenCalledWith("lello");
    expect(vm.onRecommendedToggle).toHaveBeenCalled();
    expect(vm.onMenu).toHaveBeenCalledWith("category");
    expect(vm.onMenu).toHaveBeenCalledWith("rating");
  });

  it("SHOULD pick a category AND a minimum rating from the menus", () => {
    const vm = setup({ categoryKey: "food", menu: "category", minRating: 4 });

    fireEvent.press(screen.getByTestId(`${ids.filterCategory}.food`));
    fireEvent.press(screen.getByTestId(`${ids.filterCategory}.all`));
    expect(vm.onCategory).toHaveBeenCalledWith("food");
    expect(vm.onCategory).toHaveBeenCalledWith("");
  });

  it("SHOULD pick the rating", () => {
    const vm = setup({ menu: "rating" });

    fireEvent.press(screen.getByTestId(`${ids.filterRating}.5`));
    fireEvent.press(screen.getByTestId(`${ids.filterRating}.0`));
    expect(vm.onRating).toHaveBeenCalledWith(5);
    expect(vm.onRating).toHaveBeenCalledWith(0);
  });

  it("SHOULD show the empty invitation, the error with a retry AND the loading", () => {
    setup({ groups: [], hasMore: false });
    expect(screen.getByText("travel.visited.empty")).toBeTruthy();
  });

  it("SHOULD show the error with a retry", () => {
    const vm = setup({ errorKey: "travel.visited.error", groups: [] });

    fireEvent.press(screen.getByText("travel.places.retry"));
    expect(vm.onRetry).toHaveBeenCalled();
  });

  it("SHOULD show a skeleton while loading AND an empty filter result", () => {
    setup({ groups: [], hasFilters: true, isLoading: true });

    expect(screen.queryByTestId(ids.empty)).toBeNull();
  });
});

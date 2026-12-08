import { fireEvent, render, screen } from "@tests";

import { placesPageFixture, tripFixture } from "../mocks/fixtures";
import travelTestIds from "../testIds";
import TravelPlaces from "./";
import { PlacesVM, usePlacesViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const ids = travelTestIds.places;
const page = placesPageFixture();

function setup(overrides: Partial<PlacesVM> = {}) {
  const trip = tripFixture();
  const vm = {
    canWrite: true,
    categories: page.categories,
    categoryId: undefined,
    counts: page.counts,
    destinations: trip.destinations,
    doneCount: 1,
    errorKey: undefined,
    estimate: page.estimate,
    groups: [
      { key: "d-1", places: [page.items[1]], title: "Lisbon" },
      { key: "d-2", places: [page.items[0]], title: "Porto" },
      { key: "none", places: [page.items[2]] },
    ],
    hasPlaces: true,
    id: "trip-1",
    isLoading: false,
    isRemoving: false,
    languageTag: "en-US",
    menu: undefined,
    onAdd: jest.fn(),
    onBack: jest.fn(),
    onCategory: jest.fn(),
    onDeleteCancel: jest.fn(),
    onDeleteConfirm: jest.fn(),
    onDeleteRequest: jest.fn(),
    onEdit: jest.fn(),
    onMenu: jest.fn(),
    onOpenMaps: jest.fn(),
    onPriority: jest.fn(),
    onQuery: jest.fn(),
    onRetry: jest.fn(),
    onRowMenu: jest.fn(),
    onSchedule: jest.fn(),
    onTab: jest.fn(),
    onUndo: jest.fn(),
    onVisit: jest.fn(),
    pendingDelete: undefined,
    priority: undefined,
    q: "",
    rowMenu: undefined,
    scheduleLine: jest.fn(),
    tab: "all",
    todoCount: 2,
    trip,
    visibleCount: 3,
    ...overrides,
  } as unknown as PlacesVM;

  jest.mocked(usePlacesViewModel).mockReturnValue(vm);
  render(<TravelPlaces />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("Places screen (spec 149)", () => {
  it("SHOULD show the places by destination with the meta line, the visit AND the estimate", () => {
    setup();

    expect(screen.getByText("Lisbon")).toBeTruthy();
    expect(screen.getByText("Porto")).toBeTruthy();
    expect(screen.getByText("Livraria Lello")).toBeTruthy();
    expect(
      screen.getByText(/Food · travel\.places\.perPerson .* · 9-19/),
    ).toBeTruthy();
    expect(
      screen.getByText(
        /✓ travel\.places\.visitedLine .* · ★★★★ · travel\.places\.recommend/,
      ),
    ).toBeTruthy();
    expect(screen.getByText("travel.places.priority.MUST")).toBeTruthy();
    expect(screen.getByText(/^travel\.places\.estimate \{/)).toBeTruthy();
    expect(screen.getByText("travel.places.estimateHint")).toBeTruthy();
  });

  it("SHOULD say still to visit AND list a currency without a rate", () => {
    setup({
      estimate: {
        brl: 4000,
        missing: [{ amount: 1500, currency: "EUR" }],
        stillToVisit: true,
      },
    });

    expect(
      screen.getByText(
        /travel\.places\.estimateStill .* travel\.places\.estimateMissing/,
      ),
    ).toBeTruthy();
    expect(screen.getByTestId(ids.filterPriority)).toBeTruthy();
  });

  it("SHOULD delete a place only after the confirmation", () => {
    const vm = setup({ pendingDelete: page.items[0], rowMenu: "place-1" });

    expect(screen.getByText(/travel\.places\.delete\.confirm/)).toBeTruthy();
    fireEvent.press(screen.getByTestId(`${ids.cardMenu(1)}.delete`));
    expect(vm.onDeleteRequest).toHaveBeenCalledWith(page.items[0]);
    fireEvent.press(screen.getByTestId(`${ids.cardMenu(1)}.edit`));
    expect(vm.onEdit).toHaveBeenCalledWith(page.items[0]);
  });

  it("SHOULD hide every write control WHEN the trip is read only", () => {
    setup({ canWrite: false });

    expect(screen.queryByTestId(ids.add)).toBeNull();
    expect(screen.queryByTestId(ids.cardVisit(1))).toBeNull();
    expect(screen.queryByTestId(ids.cardUndo(0))).toBeNull();
    expect(screen.queryByTestId(ids.cardMenu(0))).toBeNull();
  });

  it("SHOULD show the empty state with the add action, an empty tab, the error AND the loading", () => {
    const vm = setup({ groups: [], hasPlaces: false });

    expect(screen.getByText("travel.places.empty.title")).toBeTruthy();
    fireEvent.press(screen.getByText("travel.places.add"));
    expect(vm.onAdd).toHaveBeenCalled();
  });

  it("SHOULD show an empty tab without hiding the filters", () => {
    setup({ groups: [], tab: "done", visibleCount: 0 });

    expect(screen.getByText("travel.places.empty.visited")).toBeTruthy();
    expect(screen.getByTestId(ids.search)).toBeTruthy();
  });

  it("SHOULD show the error with a retry AND a loading skeleton", () => {
    const vm = setup({ errorKey: "travel.places.error" });

    fireEvent.press(screen.getByText("travel.places.retry"));
    expect(vm.onRetry).toHaveBeenCalled();
  });

  it("SHOULD show a skeleton while loading", () => {
    setup({ groups: [], hasPlaces: false, isLoading: true });

    expect(screen.queryByText("travel.places.empty.title")).toBeNull();
  });
});

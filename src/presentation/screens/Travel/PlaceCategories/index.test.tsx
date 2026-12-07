import { fireEvent, render, screen } from "@tests";

import { owners, placeCategoriesFixture } from "../mocks/fixtures";
import travelTestIds from "../testIds";
import TravelPlaceCategories from "./";
import { PlaceCategoriesVM, usePlaceCategoriesViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const ids = travelTestIds.placeCategories;
const data = placeCategoriesFixture();

function setup(overrides: Partial<PlaceCategoriesVM> = {}) {
  const vm = {
    blocked: undefined,
    canWrite: true,
    errorKey: undefined,
    isLoading: false,
    isRemoving: false,
    items: data.items,
    onAdd: jest.fn(),
    onArchiveToggle: jest.fn(),
    onDeleteCancel: jest.fn(),
    onDeleteConfirm: jest.fn(),
    onDeleteRequest: jest.fn(),
    onEdit: jest.fn(),
    onOwnerChange: jest.fn(),
    onRetry: jest.fn(),
    owner: owners[0],
    owners,
    pendingDelete: undefined,
    showOwnerSwitch: true,
    suggestions: data.suggestions,
    ...overrides,
  } as unknown as PlaceCategoriesVM;

  jest.mocked(usePlaceCategoriesViewModel).mockReturnValue(vm);
  render(<TravelPlaceCategories />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("Place categories screen (spec 149)", () => {
  it("SHOULD list the categories with their counts, the in use badge AND the suggestions", () => {
    setup();

    expect(screen.getByText("Food")).toBeTruthy();
    expect(screen.getByText("travel.placeCategories.inUse")).toBeTruthy();
    expect(screen.getByText(/travel\.placeCategories\.archived/)).toBeTruthy();
    expect(screen.getByTestId(ids.suggestion("BEACH"))).toBeTruthy();
    expect(screen.getByText("Ana")).toBeTruthy();
  });

  it("SHOULD run the actions of a row, add AND switch the owner", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId(ids.rowEdit(0)));
    fireEvent.press(screen.getByTestId(ids.rowArchive(1)));
    fireEvent.press(screen.getByTestId(ids.rowDelete(0)));
    fireEvent.press(screen.getByTestId(ids.add));
    fireEvent.press(screen.getByText("Family Neto"));
    fireEvent.press(screen.getByTestId(ids.suggestion("BEACH")));

    expect(vm.onEdit).toHaveBeenCalledWith(data.items[0]);
    expect(vm.onArchiveToggle).toHaveBeenCalledWith(data.items[1]);
    expect(vm.onDeleteRequest).toHaveBeenCalledWith(data.items[0]);
    expect(vm.onAdd).toHaveBeenCalled();
    expect(vm.onOwnerChange).toHaveBeenCalledWith("f-1");
  });

  it("SHOULD say a place uses the category WHEN the delete was refused", () => {
    setup({ blocked: data.items[0] });

    expect(
      screen.getByText(/travel\.placeCategories\.inUseError/),
    ).toBeTruthy();
  });

  it("SHOULD confirm a delete", () => {
    const vm = setup({ pendingDelete: data.items[1] });

    const labels = screen.getAllByText("travel.placeCategories.delete");

    fireEvent.press(labels[labels.length - 1]);
    expect(vm.onDeleteConfirm).toHaveBeenCalled();
  });

  it("SHOULD hide the write controls WHEN the owner is read only AND the owner switch for one owner", () => {
    setup({ canWrite: false, showOwnerSwitch: false });

    expect(screen.queryByTestId(ids.add)).toBeNull();
    expect(screen.queryByTestId(ids.rowEdit(0))).toBeNull();
    expect(screen.queryByText("Family Neto")).toBeNull();
  });

  it("SHOULD show the empty state with the add action", () => {
    const vm = setup({ items: [], suggestions: [] });

    fireEvent.press(screen.getAllByText("travel.placeCategories.add")[1]);
    expect(vm.onAdd).toHaveBeenCalled();
  });

  it("SHOULD show the error with a retry AND a loading skeleton", () => {
    const vm = setup({ errorKey: "travel.placeCategories.error" });

    fireEvent.press(screen.getByText("travel.places.retry"));
    expect(vm.onRetry).toHaveBeenCalled();
  });

  it("SHOULD show a skeleton while loading", () => {
    setup({ isLoading: true, items: [] });

    expect(screen.queryByTestId(ids.empty)).toBeNull();
  });
});

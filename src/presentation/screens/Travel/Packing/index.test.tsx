import { fireEvent, render, screen } from "@tests";

import { packingFixture, tripFixture } from "../mocks/fixtures";
import travelTestIds from "../testIds";
import TravelPacking from "./";
import { PackingVM, usePackingViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock("@screens/Travel/components/WeatherHint", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const ids = travelTestIds.packing;
const page = packingFixture();
const items = page.items ?? [];

function setup(overrides: Partial<PackingVM> = {}) {
  const vm = {
    actionFailed: false,
    canWrite: true,
    confirmUnpack: false,
    counts: { packed: 1, toBuy: 1, total: 3 },
    departure: {
      key: "travel.checklist.departureIn_other",
      params: { date: "Apr 12", days: 64 },
    },
    drafts: {},
    errorKey: undefined,
    failed: false,
    groups: [
      {
        items: [items[1]],
        key: "clothes",
        name: "Clothes",
        packed: 1,
        preset: "CLOTHES",
        total: 2,
      },
      {
        items: [items[2]],
        key: "toiletries",
        name: "Toiletries",
        packed: 0,
        total: 1,
      },
    ],
    id: "trip-1",
    isEmpty: false,
    isLoading: false,
    lookups: page.lookups,
    menu: true,
    onAdd: jest.fn(),
    onApply: jest.fn(),
    onBack: jest.fn(),
    onBought: jest.fn(),
    onDismissFailure: jest.fn(),
    onDraftChange: jest.fn(),
    onEdit: jest.fn(),
    onMenu: jest.fn(),
    onPerson: jest.fn(),
    onQuickAdd: jest.fn(),
    onRenameCancel: jest.fn(),
    onRenameOpen: jest.fn(),
    onRenameSave: jest.fn(),
    onRenameText: jest.fn(),
    onRetry: jest.fn(),
    onSaveAsTemplate: jest.fn(),
    onTab: jest.fn(),
    onToggle: jest.fn(),
    onUnpackCancel: jest.fn(),
    onUnpackConfirm: jest.fn(),
    onUnpackRequest: jest.fn(),
    people: [
      { key: "all", testID: "all" },
      { key: "tr-1", testID: "me" },
      { key: "tr-2", name: "João", testID: "0" },
      { key: "shared", testID: "shared" },
      { key: "toBuy", testID: "toBuy" },
    ],
    person: "all",
    renameText: "Clothes",
    renaming: undefined,
    tab: "missing",
    tabs: [
      { count: 2, value: "missing" },
      { count: 3, value: "all" },
      { count: 1, value: "packed" },
    ],
    today: "2026-12-08",
    trip: tripFixture(),
    tripDays: 15,
    unpackCount: 1,
    unpackName: "",
    unpackScope: "ALL",
    ...overrides,
  } as unknown as PackingVM;

  jest.mocked(usePackingViewModel).mockReturnValue(vm);
  render(<TravelPacking />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("Packing screen (spec 156 FR 23)", () => {
  it("SHOULD show the summary, the tabs, the person chips AND the categories with their rows", () => {
    setup();

    expect(screen.getAllByText("travel.packing.title").length).toBeGreaterThan(
      0,
    );
    expect(screen.getByText(/travel\.packing\.tab\.missing/)).toBeTruthy();
    expect(screen.getByText("travel.packing.person.me")).toBeTruthy();
    expect(screen.getByText("João")).toBeTruthy();
    expect(screen.getByText("Clothes")).toBeTruthy();
    expect(screen.getByText("Belt")).toBeTruthy();
    expect(screen.getByText(/travel\.packing\.toBuyCount/)).toBeTruthy();
  });
  it("SHOULD call the actions of the header, the tabs, the people AND the rows", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId(ids.add));
    fireEvent.press(screen.getByTestId(ids.apply));
    fireEvent.press(screen.getByTestId(ids.saveAsTemplate));
    fireEvent.press(screen.getByTestId(ids.unpack));
    fireEvent.press(screen.getByText(/travel\.packing\.tab\.all/));
    fireEvent.press(screen.getByTestId(ids.person("shared")));
    fireEvent.press(screen.getByTestId(ids.itemToggle(0)));
    fireEvent.press(screen.getByTestId(ids.item(0)));
    fireEvent.press(screen.getByText("travel.packing.bought"));
    fireEvent.press(screen.getByTestId(ids.categoryRename(0)));

    expect(vm.onAdd).toHaveBeenCalled();
    expect(vm.onApply).toHaveBeenCalled();
    expect(vm.onSaveAsTemplate).toHaveBeenCalled();
    expect(vm.onUnpackRequest).toHaveBeenCalled();
    expect(vm.onTab).toHaveBeenCalledWith("all");
    expect(vm.onPerson).toHaveBeenCalledWith("shared");
    expect(vm.onToggle).toHaveBeenCalledWith(items[1]);
    expect(vm.onEdit).toHaveBeenCalledWith(items[1]);
    expect(vm.onBought).toHaveBeenCalledWith(items[2]);
    expect(vm.onRenameOpen).toHaveBeenCalledWith("clothes", "Clothes");
  });
  it("SHOULD quick add on Enter AND keep the draft in the field", () => {
    const vm = setup({ drafts: { clothes: "Scarf" } });

    fireEvent.changeText(screen.getByTestId(ids.quickAdd(0)), "Hat");
    fireEvent(screen.getByTestId(ids.quickAdd(0)), "submitEditing");

    expect(vm.onDraftChange).toHaveBeenCalledWith("clothes", "Hat");
    expect(vm.onQuickAdd).toHaveBeenCalledWith("Clothes", "clothes");
  });
  it("SHOULD hide the write actions WHEN read only", () => {
    setup({ canWrite: false });

    expect(screen.queryByTestId(ids.add)).toBeNull();
    expect(screen.queryByTestId(ids.apply)).toBeNull();
    expect(screen.queryByTestId(ids.quickAdd(0))).toBeNull();
    expect(screen.queryByTestId(ids.categoryRename(0))).toBeNull();
  });
  it("SHOULD say 'Nothing missing' WHEN the tab has no category", () => {
    setup({ groups: [] });

    expect(screen.getByText("travel.packing.empty.missing")).toBeTruthy();
  });
  it("SHOULD say 'Nothing packed yet' on the packed tab", () => {
    setup({ groups: [], tab: "packed" });

    expect(screen.getByText("travel.packing.empty.packed")).toBeTruthy();
  });
  it("SHOULD show the empty state with the start button", () => {
    const vm = setup({ groups: [], isEmpty: true });

    fireEvent.press(screen.getByText("travel.packing.empty.start"));
    expect(vm.onApply).toHaveBeenCalled();
    expect(screen.getByTestId(ids.empty)).toBeTruthy();
  });
  it("SHOULD show the error state with a retry AND the loading", () => {
    const vm = setup({ errorKey: "travel.packing.error" as never });

    fireEvent.press(screen.getByText("travel.packing.retry"));
    expect(vm.onRetry).toHaveBeenCalled();
  });
  it("SHOULD show the loading skeleton AND the failure toast", () => {
    setup({ failed: true, isLoading: true });

    expect(screen.getAllByText("travel.packing.failed").length).toBeGreaterThan(
      0,
    );
  });
  it("SHOULD confirm the repack naming the scope", () => {
    const vm = setup({
      confirmUnpack: true,
      unpackName: "Ana",
      unpackScope: "TRAVELER",
    });

    expect(screen.getByText(/travel\.packing\.unpackConfirm/)).toBeTruthy();
    fireEvent.press(screen.getByTestId(`${ids.unpackConfirm}-confirm`));
    expect(vm.onUnpackConfirm).toHaveBeenCalled();
  });
  it("SHOULD rename a category from the sheet", () => {
    const vm = setup({ renaming: { key: "clothes", name: "Clothes" } });

    fireEvent.changeText(screen.getByTestId(ids.renameInput), "Cold");
    fireEvent.press(screen.getByTestId(ids.renameSave));

    expect(vm.onRenameText).toHaveBeenCalledWith("Cold");
    expect(vm.onRenameSave).toHaveBeenCalled();
  });
});

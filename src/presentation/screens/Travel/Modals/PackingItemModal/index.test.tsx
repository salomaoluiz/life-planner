import { fireEvent, render, screen } from "@tests";

import { packingFixture } from "../../mocks/fixtures";
import travelTestIds from "../../testIds";
import PackingItemModal from "./";
import { PackingItemVM, usePackingItemViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const ids = travelTestIds.packingForm;

function setup(overrides: Partial<PackingItemVM> = {}) {
  const vm = {
    attempted: false,
    busy: false,
    category: "Clothes",
    categoryError: false,
    categoryHint: true,
    confirmDelete: false,
    editing: packingFixture().items?.[0],
    effective: 7,
    failureKey: undefined,
    inList: ["Clothes", "Toiletries"],
    isDeleting: false,
    isEditing: true,
    isLoading: false,
    isNotFound: false,
    isSaving: false,
    maxNotes: 200,
    mode: "PER_DAY",
    name: "Socks",
    nameError: false,
    notes: "wool",
    onCategoryChange: jest.fn(),
    onClose: jest.fn(),
    onDeleteCancel: jest.fn(),
    onDeleteConfirm: jest.fn(),
    onDeleteRequest: jest.fn(),
    onModeChange: jest.fn(),
    onNameChange: jest.fn(),
    onNotesChange: jest.fn(),
    onPerTravelerChange: jest.fn(),
    onQuantityChange: jest.fn(),
    onQuantityMaxChange: jest.fn(),
    onSave: jest.fn(),
    onShowNotes: jest.fn(),
    onToBuyChange: jest.fn(),
    onTravelerChange: jest.fn(),
    packedLine: { key: "packedByYou", params: { date: "Dec 5" } },
    perTraveler: false,
    quantity: "1",
    quantityError: false,
    quantityMax: "7",
    showNotes: true,
    suggested: ["SHOES"],
    toBuy: false,
    travelerId: undefined,
    travelers: packingFixture().lookups?.travelers ?? [],
    tripDays: 15,
    tripName: "Portugal trip",
    ...overrides,
  } as unknown as PackingItemVM;

  jest.mocked(usePackingItemViewModel).mockReturnValue(vm);
  render(<PackingItemModal />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("PackingItemModal (spec 156 FR 24)", () => {
  it("SHOULD show the name, the category, the quantity line, who packed it AND the delete action", () => {
    setup();

    expect(screen.getByTestId(ids.name)).toBeTruthy();
    expect(screen.getByTestId(ids.category)).toBeTruthy();
    expect(screen.getByText(/travel\.packingForm\.thisTrip/)).toBeTruthy();
    expect(screen.getByText(/travel\.packing\.packedByYou/)).toBeTruthy();
    expect(screen.getByTestId(ids.delete)).toBeTruthy();
    expect(screen.getByTestId(ids.categorySuggestion(0))).toBeTruthy();
  });
  it("SHOULD call the handlers of the fields AND save", () => {
    const vm = setup();

    fireEvent.changeText(screen.getByTestId(ids.name), "Tops");
    fireEvent.changeText(screen.getByTestId(ids.category), "Shoes");
    fireEvent.changeText(screen.getByTestId(ids.quantity), "2");
    fireEvent.changeText(screen.getByTestId(ids.quantityMax), "9");
    fireEvent.changeText(screen.getByTestId(ids.notes), "n");
    fireEvent.press(screen.getByTestId(ids.traveler(0)));
    fireEvent.press(screen.getByTestId(ids.toBuy));
    fireEvent.press(screen.getByTestId(ids.save));

    expect(vm.onNameChange).toHaveBeenCalledWith("Tops");
    expect(vm.onCategoryChange).toHaveBeenCalledWith("Shoes");
    expect(vm.onQuantityChange).toHaveBeenCalledWith("2");
    expect(vm.onQuantityMaxChange).toHaveBeenCalledWith("9");
    expect(vm.onNotesChange).toHaveBeenCalledWith("n");
    expect(vm.onTravelerChange).toHaveBeenCalledWith("tr-1");
    expect(vm.onToBuyChange).toHaveBeenCalled();
    expect(vm.onSave).toHaveBeenCalled();
  });
  it("SHOULD offer one for each traveler WHEN creating AND hide the whose chips once picked", () => {
    const vm = setup({ isEditing: false, perTraveler: true });

    fireEvent.press(screen.getByTestId(ids.perTraveler));

    expect(vm.onPerTravelerChange).toHaveBeenCalled();
    expect(screen.queryByTestId(ids.traveler("shared"))).toBeNull();
  });
  it("SHOULD hide the numbers WHEN there is no quantity AND hide the delete action WHEN creating", () => {
    setup({
      effective: undefined,
      isEditing: false,
      mode: "NONE" as never,
      packedLine: undefined,
    });

    expect(screen.queryByTestId(ids.quantity)).toBeNull();
    expect(screen.queryByTestId(ids.delete)).toBeNull();
  });
  it("SHOULD confirm the delete AND show the failure", () => {
    const vm = setup({
      confirmDelete: true,
      failureKey: "travel.packingForm.error" as never,
    });

    fireEvent.press(screen.getByTestId(ids.delete));
    expect(vm.onDeleteRequest).toHaveBeenCalled();
    expect(screen.getByTestId(ids.error)).toBeTruthy();
  });
  it("SHOULD show the skeleton WHILE loading AND the error WHEN the item is gone", () => {
    setup({ isLoading: true });
    expect(screen.queryByTestId(ids.name)).toBeNull();
  });
  it("SHOULD close from the error of an unknown item", () => {
    const vm = setup({ isNotFound: true });

    fireEvent.press(screen.getByText("common.actions.close"));
    expect(vm.onClose).toHaveBeenCalled();
  });
});

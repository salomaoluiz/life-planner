import { fireEvent, render, screen } from "@tests";

import { packingTemplatesFixture } from "../mocks/fixtures";
import travelTestIds from "../testIds";
import TravelPackingTemplates from "./";
import { PackingTemplatesVM, usePackingTemplatesViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const ids = travelTestIds.packingTemplates;
const editor = travelTestIds.packingTemplate;

function setup(overrides: Partial<PackingTemplatesVM> = {}) {
  const vm = {
    attempted: false,
    canAddItem: true,
    canWrite: true,
    confirmDelete: false,
    failureKey: undefined,
    isDeleting: false,
    isEditing: true,
    isLoading: false,
    isSaving: false,
    items: [
      {
        category: "Clothes",
        key: "k1",
        max: "7",
        mode: "PER_DAY",
        name: "Socks",
        perTraveler: true,
        quantity: "1",
      },
      {
        category: "Shoes",
        key: "k2",
        max: "",
        mode: "FIXED",
        name: "Boots",
        perTraveler: false,
        quantity: "2",
      },
      {
        category: "Hats",
        key: "k3",
        max: "",
        mode: "NONE",
        name: "Cap",
        perTraveler: false,
        quantity: "",
      },
    ],
    itemsError: false,
    name: "My bag",
    nameError: false,
    onAddItem: jest.fn(),
    onDeleteCancel: jest.fn(),
    onDeleteConfirm: jest.fn(),
    onDeleteRequest: jest.fn(),
    onItemChange: jest.fn(),
    onItemRemove: jest.fn(),
    onNameChange: jest.fn(),
    onNew: jest.fn(),
    onOwnerChange: jest.fn(),
    onRetry: jest.fn(),
    onSave: jest.fn(),
    onSelect: jest.fn(),
    options: [{ label: "Me", value: "USER:u-1" }],
    owner: "USER:u-1",
    queryFailed: false,
    result: packingTemplatesFixture(),
    selected: "pt-1",
    selectedIsNew: false,
    ...overrides,
  } as unknown as PackingTemplatesVM;

  jest.mocked(usePackingTemplatesViewModel).mockReturnValue(vm);
  render(<TravelPackingTemplates />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("Packing templates screen (spec 156 FR 25)", () => {
  it("SHOULD list the templates, the read only preset AND the editor items", () => {
    setup();

    expect(screen.getByTestId(ids.row(0))).toBeTruthy();
    expect(
      screen.getByText(/travel\.packingTemplates\.appReadOnly/),
    ).toBeTruthy();
    expect(screen.getByTestId(editor.item(0))).toBeTruthy();
    expect(screen.getByDisplayValue("Socks")).toBeTruthy();
  });
  it("SHOULD select, add, edit, remove, save AND delete", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId(ids.row(0)));
    fireEvent.press(screen.getByTestId(ids.add));
    fireEvent.press(screen.getByTestId(editor.addItem));
    fireEvent.changeText(screen.getByTestId(editor.name), "New");
    fireEvent.changeText(screen.getByDisplayValue("Socks"), "Sock");
    fireEvent.changeText(screen.getByDisplayValue("Clothes"), "Cloth");
    fireEvent.changeText(screen.getByDisplayValue("Boots"), "Boot");
    fireEvent.press(screen.getByTestId(editor.itemRemove(0)));
    fireEvent.press(screen.getByTestId(editor.save));
    fireEvent.press(screen.getByTestId(editor.delete));

    expect(vm.onSelect).toHaveBeenCalledWith("pt-1");
    expect(vm.onNew).toHaveBeenCalled();
    expect(vm.onAddItem).toHaveBeenCalled();
    expect(vm.onNameChange).toHaveBeenCalledWith("New");
    expect(vm.onItemChange).toHaveBeenCalledWith("k1", { name: "Sock" });
    expect(vm.onItemChange).toHaveBeenCalledWith("k1", { category: "Cloth" });
    expect(vm.onItemRemove).toHaveBeenCalledWith("k1");
    expect(vm.onSave).toHaveBeenCalled();
    expect(vm.onDeleteRequest).toHaveBeenCalled();
  });
  it("SHOULD change the quantity mode, the numbers AND per traveler of an item", () => {
    const vm = setup();

    fireEvent.press(screen.getAllByText("travel.packingForm.quantityFixed")[0]);
    fireEvent.changeText(screen.getByDisplayValue("1"), "2");
    fireEvent.changeText(screen.getByDisplayValue("7"), "9");
    fireEvent.press(
      screen.getAllByText("travel.packingTemplate.perTraveler")[0],
    );

    expect(vm.onItemChange).toHaveBeenCalledWith("k1", { mode: "FIXED" });
    expect(vm.onItemChange).toHaveBeenCalledWith("k1", { quantity: "2" });
    expect(vm.onItemChange).toHaveBeenCalledWith("k1", { max: "9" });
    expect(vm.onItemChange).toHaveBeenCalledWith("k1", { perTraveler: false });
  });
  it("SHOULD hide save AND delete WHEN the template is read only", () => {
    setup({ canWrite: false });

    expect(screen.queryByTestId(editor.save)).toBeNull();
    expect(screen.queryByTestId(editor.delete)).toBeNull();
  });
  it("SHOULD show the owner chips of a new template, the errors AND the failure", () => {
    setup({
      failureKey: "travel.packingTemplate.error" as never,
      isEditing: false,
      itemsError: true,
      nameError: true,
      options: [
        { label: "Me", value: "USER:u-1" },
        { label: "Family", value: "FAMILY:f-1" },
      ],
      selectedIsNew: true,
    });

    expect(screen.getByText("Family")).toBeTruthy();
    expect(screen.getByText("travel.packingTemplate.emptyItems")).toBeTruthy();
    expect(screen.getByTestId(editor.error)).toBeTruthy();
    expect(screen.queryByTestId(editor.delete)).toBeNull();
  });
  it("SHOULD show the empty list, the error with a retry AND the loading", () => {
    setup({ result: { items: [], presets: [] }, selected: undefined });
    expect(screen.getByTestId(ids.empty)).toBeTruthy();
  });
  it("SHOULD retry from the error state", () => {
    const vm = setup({ queryFailed: true, selected: undefined });

    fireEvent.press(screen.getByText("travel.packingTemplates.retry"));
    expect(vm.onRetry).toHaveBeenCalled();
  });
  it("SHOULD show the skeleton WHILE loading", () => {
    setup({ isLoading: true, selected: undefined });

    expect(screen.queryByTestId(ids.row(0))).toBeNull();
  });
  it("SHOULD confirm the delete", () => {
    const vm = setup({ confirmDelete: true });

    fireEvent.press(screen.getByTestId(`${editor.deleteConfirm}-confirm`));
    expect(vm.onDeleteConfirm).toHaveBeenCalled();
  });
});

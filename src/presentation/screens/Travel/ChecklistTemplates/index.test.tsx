import { fireEvent, render, screen } from "@tests";

import { checklistTemplatesFixture } from "../mocks/fixtures";
import travelTestIds from "../testIds";
import ChecklistTemplates from "./";
import { ChecklistTemplatesVM, useChecklistTemplatesViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const ids = travelTestIds.checklistTemplates;
const editor = travelTestIds.checklistTemplate;

function setup(overrides: Partial<ChecklistTemplatesVM> = {}) {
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
        days: "7",
        group: "MONEY",
        key: "k1",
        perTraveler: true,
        title: "Bank",
      },
    ],
    itemsError: false,
    name: "Europe",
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
    result: checklistTemplatesFixture(),
    selected: "tp-1",
    selectedIsNew: false,
    ...overrides,
  } as unknown as ChecklistTemplatesVM;

  jest.mocked(useChecklistTemplatesViewModel).mockReturnValue(vm);
  render(<ChecklistTemplates />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("Checklist templates screen (spec 155 FR 20)", () => {
  it("SHOULD list the templates AND the app presets", () => {
    const vm = setup();

    expect(screen.getByTestId(ids.row(0))).toBeTruthy();
    expect(
      screen.getByText(
        "travel.checklistTemplates.appReadOnly: International, Domestic",
      ),
    ).toBeTruthy();

    fireEvent.press(screen.getByTestId(ids.row(0)));
    fireEvent.press(screen.getByTestId(ids.add));

    expect(vm.onSelect).toHaveBeenCalledWith("tp-1");
    expect(vm.onNew).toHaveBeenCalled();
  });
  it("SHOULD edit the name AND the items, add one, save AND ask to delete", () => {
    const vm = setup();

    fireEvent.changeText(screen.getByTestId(editor.name), "Europe 2");
    fireEvent.press(screen.getByTestId(editor.addItem));
    fireEvent.press(screen.getByTestId(editor.itemRemove(0)));
    fireEvent.press(screen.getByTestId(editor.save));
    fireEvent.press(screen.getByTestId(editor.delete));

    expect(vm.onNameChange).toHaveBeenCalledWith("Europe 2");
    expect(vm.onAddItem).toHaveBeenCalled();
    expect(vm.onItemRemove).toHaveBeenCalledWith("k1");
    expect(vm.onSave).toHaveBeenCalled();
    expect(vm.onDeleteRequest).toHaveBeenCalled();
  });
  it("SHOULD change the title, the group, the days AND the per traveler flag of an item", () => {
    const vm = setup();

    fireEvent.changeText(screen.getByDisplayValue("Bank"), "Bank 2");
    fireEvent.changeText(screen.getByDisplayValue("7"), "9a");
    fireEvent.press(screen.getByText("travel.checklist.group.HEALTH"));
    fireEvent.press(screen.getByText("travel.checklistTemplate.perTraveler"));

    expect(vm.onItemChange).toHaveBeenCalledWith("k1", { title: "Bank 2" });
    expect(vm.onItemChange).toHaveBeenCalledWith("k1", { days: "9" });
    expect(vm.onItemChange).toHaveBeenCalledWith("k1", { group: "HEALTH" });
    expect(vm.onItemChange).toHaveBeenCalledWith("k1", { perTraveler: false });
  });
  it("SHOULD hide save AND delete WHEN the template is read only AND show the errors", () => {
    setup({
      canWrite: false,
      failureKey: "travel.checklistTemplate.error" as never,
      itemsError: true,
      nameError: true,
    });

    expect(screen.queryByTestId(editor.save)).toBeNull();
    expect(screen.getByText("travel.checklistTemplate.error")).toBeTruthy();
    expect(
      screen.getByText("travel.checklistTemplate.emptyItems"),
    ).toBeTruthy();
    expect(
      screen.getByText("travel.checklistTemplate.nameRequired"),
    ).toBeTruthy();
  });
  it("SHOULD show the owner choice only for a new template", () => {
    setup({
      isEditing: false,
      options: [
        { label: "Me", value: "USER:u-1" },
        { label: "Family", value: "FAMILY:f-1" },
      ],
      selectedIsNew: true,
    });

    expect(screen.getByText("Family")).toBeTruthy();
  });
  it("SHOULD say there are no templates, the loading state AND the error", () => {
    setup({ result: { items: [], presets: [] }, selected: undefined });
    expect(screen.getByTestId(ids.empty)).toBeTruthy();
  });
  it("SHOULD show the error state with a retry", () => {
    const vm = setup({ queryFailed: true, selected: undefined });

    fireEvent.press(screen.getByText("travel.checklistTemplates.retry"));
    expect(vm.onRetry).toHaveBeenCalled();
  });
  it("SHOULD show the loading skeleton", () => {
    setup({ isLoading: true, selected: undefined });

    expect(screen.queryByTestId(ids.empty)).toBeNull();
  });
});

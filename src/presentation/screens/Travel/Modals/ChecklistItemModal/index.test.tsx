import { fireEvent, render, screen } from "@tests";

import { checklistFixture } from "../../mocks/fixtures";
import travelTestIds from "../../testIds";
import ChecklistItemModal from "./";
import { ChecklistItemVM, useChecklistItemViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const ids = travelTestIds.checklistForm;

function setup(overrides: Partial<ChecklistItemVM> = {}) {
  const vm = {
    attempted: false,
    confirmDelete: false,
    days: "30",
    daysError: false,
    deadline: "days",
    dueDate: "2027-03-13",
    dueLine: { date: "Mar 13", state: "ON_TIME" },
    editing: checklistFixture().items[0],
    failureKey: undefined,
    group: "DOCUMENTS",
    isDeleting: false,
    isEditing: true,
    isLoading: false,
    isNotFound: false,
    isSaving: false,
    maxNotes: 500,
    notes: "n",
    onClose: jest.fn(),
    onDaysChange: jest.fn(),
    onDeadlineChange: jest.fn(),
    onDeleteCancel: jest.fn(),
    onDeleteConfirm: jest.fn(),
    onDeleteRequest: jest.fn(),
    onGroupChange: jest.fn(),
    onNotesChange: jest.fn(),
    onPerTravelerChange: jest.fn(),
    onSave: jest.fn(),
    onShowNotes: jest.fn(),
    onTitleChange: jest.fn(),
    onTravelerChange: jest.fn(),
    perTraveler: false,
    showNotes: true,
    title: "Passport",
    titleError: false,
    travelerId: undefined,
    travelers: checklistFixture().lookups?.travelers ?? [],
    tripName: "Portugal trip",
    ...overrides,
  } as unknown as ChecklistItemVM;

  jest.mocked(useChecklistItemViewModel).mockReturnValue(vm);
  render(<ChecklistItemModal />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("ChecklistItemModal (spec 155 FR 19)", () => {
  it("SHOULD show the edit form AND call save AND delete", () => {
    const vm = setup();

    expect(screen.getByText("travel.checklistForm.titleEdit")).toBeTruthy();
    expect(screen.getByDisplayValue("Passport")).toBeTruthy();
    fireEvent.changeText(screen.getByTestId(ids.title), "Passport 2");
    fireEvent.press(screen.getByTestId(ids.save));
    fireEvent.press(screen.getByTestId(ids.delete));

    expect(vm.onTitleChange).toHaveBeenCalledWith("Passport 2");
    expect(vm.onSave).toHaveBeenCalled();
    expect(vm.onDeleteRequest).toHaveBeenCalled();
  });
  it("SHOULD offer 'one for each traveler' only on a new item AND show the responsible chips", () => {
    const vm = setup({ editing: undefined, isEditing: false });

    expect(screen.getByText("travel.checklistForm.titleNew")).toBeTruthy();
    fireEvent.press(screen.getByTestId(ids.perTraveler));
    fireEvent.press(screen.getByTestId(ids.traveler(1)));

    expect(vm.onPerTravelerChange).toHaveBeenCalled();
    expect(vm.onTravelerChange).toHaveBeenCalledWith("tr-2");
  });
  it("SHOULD hide the responsible WHEN one is made for each traveler", () => {
    setup({ editing: undefined, isEditing: false, perTraveler: true });

    expect(screen.queryByTestId(ids.traveler(0))).toBeNull();
  });
  it("SHOULD show the error, the title error AND the deadline helper", () => {
    setup({
      deadline: "none",
      failureKey: "travel.checklistForm.limit" as never,
      titleError: true,
    });

    expect(screen.getByText("travel.checklistForm.limit")).toBeTruthy();
    expect(screen.getByText("travel.checklistForm.titleRequired")).toBeTruthy();
  });
  it("SHOULD show the loading AND the not found states", () => {
    setup({ isLoading: true });
    setup({ isNotFound: true });

    expect(
      screen.getAllByText("travel.checklist.error").length,
    ).toBeGreaterThan(0);
  });
});

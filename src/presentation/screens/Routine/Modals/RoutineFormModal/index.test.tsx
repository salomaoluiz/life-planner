import { fireEvent, render, screen } from "@tests";

import RoutineFormModal from "./";
import { RoutineFormVM, useRoutineFormViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock("@screens/Routine/components/RoutineIconPicker", () => ({
  __esModule: true,
  default: () => null,
}));

function setup(overrides: Partial<RoutineFormVM> = {}) {
  const vm = {
    coverColor: "#4F5BD5",
    description: "",
    errors: { description: false, name: false },
    formError: undefined,
    icon: "clock-outline",
    isEditing: false,
    isSaving: false,
    name: "House",
    nameTaken: false,
    onClose: jest.fn(),
    onColorChange: jest.fn(),
    onDescriptionChange: jest.fn(),
    onIconChange: jest.fn(),
    onNameChange: jest.fn(),
    onOwnerChange: jest.fn(),
    onSave: jest.fn(),
    ownerId: "u-1",
    ownerName: "",
    ownerOptions: [
      { id: "u-1", isUser: true, name: "Ana" },
      { id: "f-1", isUser: false, name: "Family One" },
    ],
    showOwnerPicker: true,
    triedSave: false,
    ...overrides,
  } as unknown as RoutineFormVM;

  jest.mocked(useRoutineFormViewModel).mockReturnValue(vm);
  render(<RoutineFormModal />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD show the fields, the preview AND the colors, and save", () => {
  const vm = setup();

  expect(screen.getByText("routines.form.title.new")).toBeOnTheScreen();
  expect(screen.getByTestId("routines.form.preview")).toBeOnTheScreen();
  expect(screen.getByTestId("routines.form.owner")).toBeOnTheScreen();

  fireEvent.changeText(screen.getByTestId("routines.form.name"), "Pets");
  fireEvent.changeText(screen.getByTestId("routines.form.description"), "Mel");
  fireEvent.press(screen.getByTestId("routines.form.swatches-swatch-#10B981"));
  fireEvent.press(screen.getByTestId("routines.form.save"));
  fireEvent.press(screen.getByTestId("routines.form.cancel"));

  expect(vm.onNameChange).toHaveBeenCalledWith("Pets");
  expect(vm.onDescriptionChange).toHaveBeenCalledWith("Mel");
  expect(vm.onColorChange).toHaveBeenCalledWith("#10B981");
  expect(vm.onSave).toHaveBeenCalled();
  expect(vm.onClose).toHaveBeenCalled();
});

it("SHOULD show the owner read only WHEN editing", () => {
  setup({ isEditing: true, ownerName: "Family One", showOwnerPicker: false });

  expect(screen.getByText("routines.form.title.edit")).toBeOnTheScreen();
  expect(screen.getByText("Family One")).toBeOnTheScreen();
  expect(screen.getByText("routines.form.ownerReadOnlyHint")).toBeOnTheScreen();
});

it("SHOULD show the taken name under the name AND the other refusals under the form", () => {
  setup({ nameTaken: true });
  expect(
    screen.getByText("routines.errors.ROUTINE_NAME_TAKEN"),
  ).toBeOnTheScreen();
  screen.unmount();

  setup({ formError: "routines.errors.ROUTINE_LIMIT" });
  expect(screen.getByTestId("routines.form.error")).toBeOnTheScreen();
});

it("SHOULD flag an empty name only after a save attempt", () => {
  setup({ errors: { description: false, name: true }, triedSave: true });

  expect(screen.getAllByText("routines.form.name").length).toBeGreaterThan(1);
});

it("SHOULD show the personal label WHEN editing a routine without an owner name", () => {
  setup({ isEditing: true, ownerName: "", showOwnerPicker: false });

  expect(screen.getByText("routines.form.personal")).toBeOnTheScreen();
});

it("SHOULD flag the description only after a save attempt AND hide the picker WITH a single owner", () => {
  setup({
    errors: { description: true, name: false },
    showOwnerPicker: false,
    triedSave: true,
  });

  expect(
    screen.getAllByText("routines.form.description").length,
  ).toBeGreaterThan(1);
  expect(screen.queryByTestId("routines.form.owner")).toBeNull();
  expect(screen.getByText("routines.form.ownerHint")).toBeOnTheScreen();
});

it("SHOULD label the save button as save WHEN editing", () => {
  setup({ isEditing: true, ownerName: "Ana", showOwnerPicker: false });

  expect(screen.getByText("routines.form.save")).toBeOnTheScreen();
});

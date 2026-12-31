import { fireEvent, render, screen } from "@tests";

import TemplateEditModal from "./";
import { TemplateEditVM, useTemplateEditViewModel } from "./hooks";

jest.mock("./hooks");

function setup(overrides: Partial<TemplateEditVM> = {}) {
  jest
    .requireMock("@presentation/theme")
    .useBreakpoint.mockReturnValue("expanded");
  const vm = {
    canSave: true,
    description: "",
    descriptionMax: 500,
    formError: undefined,
    isSaving: false,
    name: "Dog care",
    nameMax: 60,
    nameTaken: false,
    onClose: jest.fn(),
    onDescriptionChange: jest.fn(),
    onNameChange: jest.fn(),
    onSave: jest.fn(),
    ...overrides,
  } as unknown as TemplateEditVM;

  jest.mocked(useTemplateEditViewModel).mockReturnValue(vm);
  render(<TemplateEditModal />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD show the fields AND save or cancel", () => {
  const vm = setup();

  fireEvent.changeText(screen.getByTestId("routines.templateEdit.name"), "Cat");
  fireEvent.press(screen.getByTestId("routines.templateEdit.save"));
  fireEvent.press(screen.getByTestId("routines.templateEdit.cancel"));

  expect(vm.onNameChange).toHaveBeenCalledWith("Cat");
  expect(vm.onSave).toHaveBeenCalled();
  expect(vm.onClose).toHaveBeenCalled();
});

it("SHOULD show the taken name on the field AND another error in the line", () => {
  setup({ formError: "routines.errors.ROUTINE_ARCHIVED", nameTaken: true });

  expect(
    screen.getByText("routines.errors.ROUTINE_TEMPLATE_NAME_TAKEN"),
  ).toBeTruthy();
  expect(screen.getByTestId("routines.templateEdit.error")).toBeTruthy();
});

it("SHOULD hide the cancel button AND show a full width save WHEN the density is compact", () => {
  jest
    .requireMock("@presentation/theme")
    .useBreakpoint.mockReturnValue("compact");
  const vm = {
    canSave: true,
    description: "",
    descriptionMax: 500,
    formError: undefined,
    isSaving: false,
    name: "Dog care",
    nameMax: 60,
    nameTaken: false,
    onClose: jest.fn(),
    onDescriptionChange: jest.fn(),
    onNameChange: jest.fn(),
    onSave: jest.fn(),
  } as unknown as TemplateEditVM;

  jest.mocked(useTemplateEditViewModel).mockReturnValue(vm);
  render(<TemplateEditModal />);

  expect(screen.queryByTestId("routines.templateEdit.cancel")).toBeNull();
  expect(screen.getByTestId("routines.templateEdit.save")).toBeTruthy();
});

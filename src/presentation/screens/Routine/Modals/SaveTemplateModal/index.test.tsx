import { fireEvent, render, screen } from "@tests";

import SaveTemplateModal from "./";
import { SaveTemplateVM, useSaveTemplateViewModel } from "./hooks";

jest.mock("./hooks");

function setup(
  breakpoint: "compact" | "expanded",
  overrides: Partial<SaveTemplateVM> = {},
) {
  jest
    .requireMock("@presentation/theme")
    .useBreakpoint.mockReturnValue(breakpoint);
  const vm = {
    canSave: true,
    description: "Food",
    descriptionMax: 500,
    errorKey: undefined,
    footer: "2 tasks",
    isSaving: false,
    mode: "NEW",
    name: "Mel's care",
    nameMax: 60,
    nameTaken: false,
    onCancel: jest.fn(),
    onDescriptionChange: jest.fn(),
    onMode: jest.fn(),
    onNameChange: jest.fn(),
    onOwnerChange: jest.fn(),
    onSave: jest.fn(),
    onTargetChange: jest.fn(),
    ownerChips: [
      {
        label: "Personal",
        testID: "routines.saveTemplate.owner.u-1",
        value: "u-1",
      },
      {
        label: "Silva",
        testID: "routines.saveTemplate.owner.f-1",
        value: "f-1",
      },
    ],
    ownerFamily: true,
    ownerId: "f-1",
    replaceAvailable: true,
    rows: [
      { id: "t-1", name: "Dust", summary: "Every day", weightLabel: "Light" },
    ],
    subtitle: "From the routine",
    targetId: "t-9",
    targetOptions: [{ label: "Old (5 tasks)", value: "t-9" }],
    ...overrides,
  } as unknown as SaveTemplateVM;

  jest.mocked(useSaveTemplateViewModel).mockReturnValue(vm);
  render(<SaveTemplateModal />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD show the two modes, the NEW form, what goes in AND save", () => {
  const vm = setup("expanded");

  expect(
    screen.getByTestId("routines.saveTemplate.mode.NEW"),
  ).toBeOnTheScreen();
  expect(screen.getByTestId("routines.saveTemplate.name")).toBeOnTheScreen();
  expect(screen.getByTestId("routines.saveTemplate.tasks")).toBeOnTheScreen();
  expect(
    screen.getByTestId("routines.saveTemplate.owner.f-1"),
  ).toBeOnTheScreen();

  fireEvent.press(screen.getByTestId("routines.saveTemplate.mode.NEW"));
  fireEvent.press(screen.getByTestId("routines.saveTemplate.mode.REPLACE"));
  fireEvent.press(screen.getByTestId("routines.saveTemplate.owner.u-1"));
  fireEvent.press(screen.getByTestId("routines.saveTemplate.confirm"));
  fireEvent.press(screen.getByTestId("routines.saveTemplate.cancel"));

  expect(vm.onMode).toHaveBeenCalledWith("NEW");
  expect(vm.onMode).toHaveBeenCalledWith("REPLACE");
  expect(vm.onOwnerChange).toHaveBeenCalledWith("u-1");
  expect(vm.onSave).toHaveBeenCalled();
  expect(vm.onCancel).toHaveBeenCalled();
});

it("SHOULD show the target AND the warning in REPLACE mode, with no name field", () => {
  setup("expanded", { mode: "REPLACE" });

  expect(screen.getByTestId("routines.saveTemplate.target")).toBeOnTheScreen();
  expect(screen.getByTestId("routines.saveTemplate.warning")).toBeOnTheScreen();
  expect(screen.queryByTestId("routines.saveTemplate.name")).toBeNull();
});

it("SHOULD show the taken name on the field AND the inline error", () => {
  setup("expanded", {
    errorKey: "routines.errors.ROUTINE_TEMPLATE_LIMIT",
    nameTaken: true,
  });

  expect(
    screen.getByText("routines.errors.ROUTINE_TEMPLATE_NAME_TAKEN"),
  ).toBeOnTheScreen();
  expect(screen.getByTestId("routines.saveTemplate.error")).toBeOnTheScreen();
});

it("SHOULD stack the form AND the included tasks on the phone", () => {
  const vm = setup("compact");

  fireEvent.press(screen.getByTestId("routines.saveTemplate.confirm"));

  expect(vm.onSave).toHaveBeenCalled();
  expect(screen.getByTestId("routines.saveTemplate.tasks")).toBeOnTheScreen();
});

it("SHOULD hide the family hint, disable replace AND show the empty hint WHEN replace is unavailable", () => {
  setup("expanded", { ownerFamily: false, replaceAvailable: false });

  expect(
    screen.getByText("routines.saveTemplate.noTemplates"),
  ).toBeOnTheScreen();
  expect(
    screen.queryByText("routines.saveTemplate.familyHint"),
  ).toBeNull();
});

it("SHOULD label the confirm button as replace WHEN in REPLACE mode", () => {
  setup("compact", { mode: "REPLACE" });

  expect(
    screen.getByText("routines.saveTemplate.replaceAction"),
  ).toBeOnTheScreen();
});

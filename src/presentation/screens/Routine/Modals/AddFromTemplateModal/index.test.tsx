import { fireEvent, render, screen } from "@tests";

import AddFromTemplateModal from "./";
import { AddFromTemplateVM, useAddFromTemplateViewModel } from "./hooks";

jest.mock("./hooks");

function setup(
  breakpoint: "compact" | "expanded",
  overrides: Partial<AddFromTemplateVM> = {},
) {
  jest
    .requireMock("@presentation/theme")
    .useBreakpoint.mockReturnValue(breakpoint);
  const vm = {
    canAdd: true,
    confirmLabel: "Add 2 tasks",
    errorKey: undefined,
    existing: ["Clean the bathrooms"],
    footer: "2 new tasks",
    isAdding: false,
    list: [
      {
        id: "HOME_KITCHEN",
        isPreset: true,
        meta: "House · 2 tasks",
        name: "Kitchen",
        selected: true,
      },
      {
        id: "t-1",
        isPreset: false,
        meta: "Silva · 5 tasks",
        name: "New house",
        selected: false,
      },
    ],
    onCancel: jest.fn(),
    onConfirm: jest.fn(),
    onPick: jest.fn(),
    onToggle: jest.fn(),
    rows: [
      {
        checked: true,
        index: 0,
        name: "Dishes",
        summary: "Every day",
        weightLabel: "Light",
      },
      {
        checked: false,
        index: 1,
        name: "Trash",
        summary: "Mon",
        weightLabel: "Light",
      },
    ],
    subtitle: "In the routine House",
    ...overrides,
  } as unknown as AddFromTemplateVM;

  jest.mocked(useAddFromTemplateViewModel).mockReturnValue(vm);
  render(<AddFromTemplateModal />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD list the templates, the tasks, the ones the routine has AND add", () => {
  const vm = setup("expanded");

  expect(screen.getByTestId("routines.addTemplate.existing")).toBeOnTheScreen();
  expect(screen.getByTestId("routines.addTemplate.count")).toHaveTextContent(
    "2 new tasks",
  );
  expect(
    screen.getByTestId("routines.addTemplate.confirm-label"),
  ).toHaveTextContent("Add 2 tasks");

  fireEvent.press(screen.getByTestId("routines.addTemplate.pick.t-1"));
  fireEvent.press(screen.getByTestId("routines.addTemplate.task.1"));
  fireEvent.press(screen.getByTestId("routines.addTemplate.confirm"));
  fireEvent.press(screen.getByTestId("routines.addTemplate.cancel"));

  expect(vm.onPick).toHaveBeenCalledWith("t-1");
  expect(vm.onToggle).toHaveBeenCalledWith(1);
  expect(vm.onConfirm).toHaveBeenCalled();
  expect(vm.onCancel).toHaveBeenCalled();
});

it("SHOULD mark an unticked row AND show the server error", () => {
  setup("expanded", { errorKey: "routines.errors.TASK_LIMIT" });

  expect(screen.getByTestId("routines.addTemplate.error")).toBeOnTheScreen();
  expect(
    screen.getByTestId("routines.addTemplate.task.1-summary"),
  ).toHaveTextContent(/routines.addTemplate.unticked/);
});

it("SHOULD stack the content on the phone with a sticky confirm", () => {
  const vm = setup("compact");

  fireEvent.press(screen.getByTestId("routines.addTemplate.confirm"));

  expect(vm.onConfirm).toHaveBeenCalled();
  expect(screen.queryByTestId("routines.addTemplate.cancel")).toBeNull();
});

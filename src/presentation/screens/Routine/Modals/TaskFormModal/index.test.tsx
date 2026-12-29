import { fireEvent, render, screen } from "@tests";

import { routineFixture } from "../../mocks/fixtures";
import TaskFormModal from "./";
import { TaskFormVM, useTaskFormViewModel } from "./hooks";
import { defaultTaskForm } from "./models/taskFormMapping";

jest.mock("./hooks");

function setup(overrides: Partial<TaskFormVM> = {}) {
  const vm = {
    confirmDelete: false,
    detailLine: "Next: today",
    errors: {
      dates: false,
      interval: false,
      name: false,
      notes: false,
      time: false,
      times: false,
      weekdays: false,
      weeks: false,
    },
    formError: undefined,
    isEditing: false,
    isFamily: true,
    isLoading: false,
    isSaving: false,
    markCount: 0,
    members: [
      { isSelf: true, name: "Ana", userId: "u-1" },
      { isSelf: false, name: "Bia", userId: "u-2" },
    ],
    nameTaken: false,
    onArchive: jest.fn(),
    onAssigneesChange: jest.fn(),
    onClose: jest.fn(),
    onDeleteCancel: jest.fn(),
    onDeleteConfirm: jest.fn(),
    onDeleteRequest: jest.fn(),
    onEndChange: jest.fn(),
    onEveryIntervalChange: jest.fn(),
    onEveryUnitChange: jest.fn(),
    onFrequencyChange: jest.fn(),
    onNameChange: jest.fn(),
    onNotesChange: jest.fn(),
    onPeriodChange: jest.fn(),
    onRangeToggle: jest.fn(),
    onSave: jest.fn(),
    onStartChange: jest.fn(),
    onTimeChoiceChange: jest.fn(),
    onTimesChange: jest.fn(),
    onTimeTextChange: jest.fn(),
    onWeekdaysChange: jest.fn(),
    onWeeksChange: jest.fn(),
    rangeOpen: false,
    routine: routineFixture(),
    state: { ...defaultTaskForm("2026-12-21"), name: "Dishes" },
    summaryLine: "Every day · Any time",
    today: "2026-12-21",
    triedSave: false,
    ...overrides,
  } as unknown as TaskFormVM;

  jest.mocked(useTaskFormViewModel).mockReturnValue(vm);
  render(<TaskFormModal />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD show the fields, the assignees AND the summary, and save", () => {
  const vm = setup();

  expect(screen.getByText("routines.task.title.new")).toBeOnTheScreen();
  expect(screen.getByTestId("routines.task.assignee.u-2")).toBeOnTheScreen();
  expect(screen.getByTestId("routines.task.summary")).toHaveTextContent(
    "Every day · Any time",
  );

  fireEvent.changeText(screen.getByTestId("routines.task.name"), "Trash");
  fireEvent.changeText(screen.getByTestId("routines.task.note"), "Wed");
  fireEvent.press(screen.getByTestId("routines.task.frequency-once"));
  fireEvent.press(screen.getByTestId("routines.task.save"));
  fireEvent.press(screen.getByTestId("routines.task.cancel"));

  expect(vm.onNameChange).toHaveBeenCalledWith("Trash");
  expect(vm.onNotesChange).toHaveBeenCalledWith("Wed");
  expect(vm.onFrequencyChange).toHaveBeenCalledWith("once");
  expect(vm.onSave).toHaveBeenCalled();
  expect(vm.onClose).toHaveBeenCalled();
});

it("SHOULD hide the assignees on a personal routine", () => {
  setup({ isFamily: false });

  expect(screen.queryByTestId("routines.task.assignee.u-2")).toBeNull();
});

it("SHOULD not offer the dates for Once", () => {
  setup({
    state: { ...defaultTaskForm("2026-12-21"), frequency: "once" } as never,
  });

  expect(screen.queryByTestId("routines.task.end")).toBeNull();
  expect(screen.getByTestId("routines.task.once-date")).toBeOnTheScreen();
});

it("SHOULD fold the dates into one line on the phone AND open them with change", () => {
  const vm = setup();

  expect(screen.getByTestId("routines.task.schedule-line")).toBeOnTheScreen();
  fireEvent.press(screen.getByText("routines.task.change"));

  expect(vm.onRangeToggle).toHaveBeenCalled();
});

it("SHOULD show both dates WHEN the range is open", () => {
  setup({ rangeOpen: true });

  expect(screen.getByTestId("routines.task.start")).toBeOnTheScreen();
  expect(screen.getByTestId("routines.task.end")).toBeOnTheScreen();
});

it("SHOULD offer Archive task AND Delete task WHEN editing, with a delete confirmation", () => {
  const vm = setup({ confirmDelete: true, isEditing: true });

  fireEvent.press(screen.getByTestId("routines.task.archive"));
  fireEvent.press(screen.getByTestId("routines.task.delete"));
  fireEvent.press(screen.getByTestId("routines.task.delete-confirm-confirm"));

  expect(vm.onArchive).toHaveBeenCalled();
  expect(vm.onDeleteRequest).toHaveBeenCalled();
  expect(vm.onDeleteConfirm).toHaveBeenCalled();
});

it("SHOULD count the marks of the task in the delete confirmation (spec 174)", () => {
  setup({ confirmDelete: true, isEditing: true, markCount: 9 });

  expect(
    screen.getByText(/routines.delete.taskMessageWithMarks/),
  ).toBeOnTheScreen();
  expect(screen.getByText(/"marks":9/)).toBeOnTheScreen();
});

it("SHOULD show the errors: a taken name, the form error AND the field errors after a save attempt", () => {
  setup({ nameTaken: true });
  expect(screen.getByText("routines.errors.TASK_NAME_TAKEN")).toBeOnTheScreen();
  screen.unmount();

  setup({ formError: "routines.errors.TASK_LIMIT" });
  expect(screen.getByTestId("routines.task.error")).toBeOnTheScreen();
  screen.unmount();

  setup({
    errors: {
      dates: true,
      interval: true,
      name: true,
      notes: true,
      time: false,
      times: false,
      weekdays: true,
      weeks: false,
    },
    triedSave: true,
  });
  expect(
    screen.getByText("routines.errors.FREQUENCY_INVALID"),
  ).toBeOnTheScreen();
});

it("SHOULD show a skeleton WHILE the routine loads", () => {
  setup({ isLoading: true, routine: undefined });

  expect(screen.queryByTestId("routines.task.name")).toBeNull();
});

import { fireEvent, render, screen } from "@tests";

import { routineFixture } from "../../mocks/fixtures";
import TaskFormModal from "./";
import { TaskFormVM, useTaskFormViewModel } from "./hooks";
import { defaultTaskForm } from "./models/taskFormMapping";

jest.mock("./hooks");

function setup(overrides: Partial<TaskFormVM> = {}) {
  const vm = {
    canCountFromLastDone: true,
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
    expensePlan: { shown: false },
    floating: false,
    formError: undefined,
    goal: {
      amountError: null,
      changeHint: false,
      frequencyHint: false,
      labelError: false,
      personalOnly: false,
      stepError: null,
      unitChanged: false,
    },
    isEditing: false,
    isFamily: true,
    isLoading: false,
    isRotation: false,
    isSaving: false,
    lastDoneError: false,
    linkedExpenseCount: 0,
    maintenanceChosen: false,
    maintenanceValue: false,
    markCount: 0,
    members: [
      { isSelf: true, name: "Ana", userId: "u-1" },
      { isSelf: false, name: "Bia", userId: "u-2" },
    ],
    nameTaken: false,
    nextDates: { hint: "Fixed dates", value: "01/15/2027 · 04/15/2027" },
    onArchive: jest.fn(),
    onAssigneesChange: jest.fn(),
    onAssignModeChange: jest.fn(),
    onClose: jest.fn(),
    onDeleteCancel: jest.fn(),
    onDeleteConfirm: jest.fn(),
    onDeleteRequest: jest.fn(),
    onEndChange: jest.fn(),
    onEveryIntervalChange: jest.fn(),
    onEveryUnitChange: jest.fn(),
    onFrequencyChange: jest.fn(),
    onGoalAmountChange: jest.fn(),
    onGoalStepChange: jest.fn(),
    onGoalToggle: jest.fn(),
    onGoalUnitChange: jest.fn(),
    onGoalUnitLabelChange: jest.fn(),
    onLastDoneChange: jest.fn(),
    onMaintenanceAutomatic: jest.fn(),
    onMaintenanceChange: jest.fn(),
    onManageRooms: jest.fn(),
    onNameChange: jest.fn(),
    onNotesChange: jest.fn(),
    onPeriodChange: jest.fn(),
    onRangeToggle: jest.fn(),
    onRoomChange: jest.fn(),
    onRotationAdd: jest.fn(),
    onRotationOrderChange: jest.fn(),
    onRotationRemove: jest.fn(),
    onRotationStartChange: jest.fn(),
    onRotationUnitChange: jest.fn(),
    onSave: jest.fn(),
    onScheduleModeChange: jest.fn(),
    onStartChange: jest.fn(),
    onStockAdd: jest.fn(),
    onStockModeChange: jest.fn(),
    onStockQuantityChange: jest.fn(),
    onStockRemove: jest.fn(),
    onTimeChoiceChange: jest.fn(),
    onTimesChange: jest.fn(),
    onTimeTextChange: jest.fn(),
    onWeekdaysChange: jest.fn(),
    onWeeksChange: jest.fn(),
    onWeightChange: jest.fn(),
    rangeOpen: false,
    roomChoices: [
      { id: "room-1", label: "Living room", swatch: "#6D28D9" },
      { id: null, label: "No room", swatch: null },
    ],
    roomId: null,
    rotationCandidates: [],
    rotationDisabledReason: null,
    rotationError: false,
    rotationMembers: [],
    rotationNext: [],
    rotationStartOptions: [],
    routine: routineFixture(),
    showWeight: true,
    state: { ...defaultTaskForm("2026-12-21"), name: "Dishes" },
    stock: {
      canAdd: true,
      errorText: undefined,
      forecastLine: "",
      invalid: false,
      isEmpty: false,
      links: [],
      mode: "AUTO",
      pickable: [],
      rows: [],
    },
    summaryLine: "Every day · Any time",
    taskLoad: {
      count: 7,
      mine: { assigneeId: "u-1", mean: 11.3, points: 21 },
      mineIsSelf: true,
      mineName: "Ana",
      mode: "ASSIGNEES",
      ownerNames: ["Ana"],
      perMonth: false,
      points: 28,
    },
    today: "2026-12-21",
    triedSave: false,
    unitOptions: ["OCCURRENCE", "WEEK", "MONTH"],
    weight: 4,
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

it("SHOULD show the schedule hint only WHEN editing a task that has marks (spec 182)", () => {
  setup({ isEditing: true, markCount: 3 });

  expect(
    screen.getByTestId("routines.taskForm.scheduleHint"),
  ).toBeOnTheScreen();
  screen.unmount();

  setup({ isEditing: true, markCount: 0 });
  expect(screen.queryByTestId("routines.taskForm.scheduleHint")).toBeNull();
  screen.unmount();

  setup({ isEditing: false, markCount: 3 });
  expect(screen.queryByTestId("routines.taskForm.scheduleHint")).toBeNull();
});

it("SHOULD count the marks of the task in the delete confirmation (spec 174)", () => {
  setup({ confirmDelete: true, isEditing: true, markCount: 9 });

  expect(
    screen.getByText(/routines.delete.taskMessageWithMarks/),
  ).toBeOnTheScreen();
  expect(screen.getByText(/"marks":9/)).toBeOnTheScreen();
});

it("SHOULD say the linked expenses stay on the routine without a task WHEN there are some (spec 187)", () => {
  setup({ confirmDelete: true, isEditing: true, linkedExpenseCount: 2 });

  expect(
    screen.getByTestId("routines.task.delete-linked-expenses"),
  ).toHaveTextContent(/routines.delete.taskLinkedExpenses_other.*"count":2/);
  screen.unmount();

  setup({ confirmDelete: true, isEditing: true, linkedExpenseCount: 0 });
  expect(
    screen.queryByTestId("routines.task.delete-linked-expenses"),
  ).toBeNull();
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
      expensePlan: false,
      goal: false,
      interval: true,
      lastDone: false,
      name: true,
      notes: true,
      rotation: false,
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

describe("rotation (spec 175)", () => {
  const rotation = {
    isRotation: true,
    rotationCandidates: [{ name: "Cris", userId: "u-3" }],
    rotationMembers: [
      { isStart: true, name: "Ana", userId: "u-1" },
      { isStart: false, name: "Bia", userId: "u-2" },
    ],
    rotationNext: [
      {
        date: "2026-12-21",
        dateLabel: "Mon 21 Dec",
        isToday: true,
        name: "Ana",
        userId: "u-1",
      },
      {
        date: "2026-12-22",
        dateLabel: "Tue 22 Dec",
        isToday: false,
        name: "Bia",
        userId: "u-2",
      },
    ],
    rotationStartOptions: [
      { label: "Ana on Mon 21 Dec", value: "u-1" },
      { label: "Bia on Mon 21 Dec", value: "u-2" },
    ],
    state: {
      ...defaultTaskForm("2026-12-21"),
      assignMode: "ROTATION",
      name: "Trash",
      rotationMemberIds: ["u-1", "u-2"],
      rotationStartId: "u-1",
    },
  } as unknown as Partial<TaskFormVM>;

  function wide() {
    jest
      .requireMock("@presentation/theme")
      .useBreakpoint.mockReturnValue("expanded");
  }

  afterEach(() => {
    jest
      .requireMock("@presentation/theme")
      .useBreakpoint.mockReturnValue("compact");
  });

  it("SHOULD show the People | Rotation switch for a family routine AND change the mode", () => {
    const vm = setup();

    fireEvent.press(
      screen.getByTestId("routines.taskForm.assignMode.ROTATION"),
    );

    expect(vm.onAssignModeChange).toHaveBeenCalledWith("ROTATION");
    expect(screen.getByTestId("routines.task.assignee.u-2")).toBeOnTheScreen();
    expect(screen.queryByTestId("routines.taskForm.rotation.units")).toBeNull();
  });

  it("SHOULD show no switch on a personal routine", () => {
    setup({ isFamily: false });

    expect(screen.queryByTestId("routines.taskForm.assignMode")).toBeNull();
  });

  it("SHOULD show the rotation block on the phone, with no arrows, AND hide the assignee chips", () => {
    setup(rotation);

    expect(
      screen.getByTestId("routines.taskForm.rotation.units"),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.taskForm.rotation.unit.WEEK"),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.taskForm.rotation.member.u-1"),
    ).toBeOnTheScreen();
    expect(
      screen.queryByTestId("routines.taskForm.rotation.member.u-1.up"),
    ).toBeNull();
    expect(
      screen.getByTestId("routines.taskForm.rotation.member.u-1.remove"),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.taskForm.rotation.add.u-3"),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.taskForm.rotation.start"),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.taskForm.rotation.next"),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.taskForm.rotation.nextRow.1"),
    ).toBeOnTheScreen();
    expect(screen.queryByTestId("routines.task.assignee.u-2")).toBeNull();
  });

  it("SHOULD show the arrows, the two columns AND the next turns on the web", () => {
    wide();
    const vm = setup(rotation);

    fireEvent.press(
      screen.getByTestId("routines.taskForm.rotation.member.u-2.up"),
    );
    fireEvent.press(
      screen.getByTestId("routines.taskForm.rotation.member.u-1.remove"),
    );
    fireEvent.press(screen.getByTestId("routines.taskForm.rotation.add.u-3"));
    fireEvent.press(
      screen.getByTestId("routines.taskForm.rotation.unit.MONTH"),
    );

    expect(vm.onRotationOrderChange).toHaveBeenCalledWith(["u-2", "u-1"]);
    expect(vm.onRotationRemove).toHaveBeenCalledWith("u-1");
    expect(vm.onRotationAdd).toHaveBeenCalledWith("u-3");
    expect(vm.onRotationUnitChange).toHaveBeenCalledWith("MONTH");
    expect(
      screen.getByText("routines.tasks.form.rotation.today"),
    ).toBeOnTheScreen();
    expect(
      screen.getByText("routines.tasks.form.rotation.calendarHint"),
    ).toBeOnTheScreen();
  });

  it("SHOULD show the inline error WHEN the rotation has fewer than 2 people", () => {
    setup({ ...rotation, rotationError: true });

    expect(
      screen.getByTestId("routines.taskForm.rotation.error"),
    ).toBeOnTheScreen();
    expect(
      screen.getByText("routines.tasks.form.rotation.tooFew"),
    ).toBeOnTheScreen();
  });

  it("SHOULD show only the WEEK unit for a weekly goal", () => {
    setup({ ...rotation, unitOptions: ["WEEK"] });

    expect(
      screen.getByTestId("routines.taskForm.rotation.unit.WEEK"),
    ).toBeOnTheScreen();
    expect(
      screen.queryByTestId("routines.taskForm.rotation.unit.MONTH"),
    ).toBeNull();
  });

  it("SHOULD explain why Rotation is off for a one-time task", () => {
    setup({ rotationDisabledReason: "ONCE" });

    expect(
      screen.getByText("routines.tasks.form.rotation.onceDisabled"),
    ).toBeOnTheScreen();
  });
});

describe("weight and load (spec 176)", () => {
  it("SHOULD show the weight radios AND the load box, and pick a weight", () => {
    const vm = setup();

    expect(screen.getByTestId("routines.taskForm.weight")).toBeOnTheScreen();
    fireEvent.press(screen.getByTestId("routines.taskForm.weight.5"));
    expect(vm.onWeightChange).toHaveBeenCalledWith(5);
    expect(screen.getByTestId("routines.taskForm.load")).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.taskForm.load.points"),
    ).toHaveTextContent(/"points":28/);
    expect(screen.getByTestId("routines.taskForm.load.note")).toBeOnTheScreen();
  });

  it("SHOULD hide the weight AND the load box on a personal routine", () => {
    setup({ isFamily: false, showWeight: false });

    expect(screen.queryByTestId("routines.taskForm.weight")).toBeNull();
    expect(screen.queryByTestId("routines.taskForm.load")).toBeNull();
  });
});

describe("rooms, count from the last time done and maintenance (spec 185)", () => {
  beforeEach(() => {
    jest
      .requireMock("@presentation/theme")
      .useBreakpoint.mockReturnValue("expanded");
  });

  afterEach(() => {
    jest
      .requireMock("@presentation/theme")
      .useBreakpoint.mockReturnValue("compact");
  });

  it("SHOULD offer the rooms as chips AND report a pick AND open the Rooms modal", () => {
    const vm = setup();

    expect(screen.getByTestId("routines.taskForm.room")).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.taskForm.room.NONE").props
        .accessibilityState,
    ).toMatchObject({ selected: true });

    fireEvent.press(screen.getByTestId("routines.taskForm.room.room-1"));
    fireEvent.press(screen.getByTestId("routines.taskForm.manageRooms"));
    fireEvent.press(screen.getByTestId("routines.taskForm.room.NONE"));

    expect(vm.onRoomChange).toHaveBeenNthCalledWith(1, "room-1");
    expect(vm.onManageRooms).toHaveBeenCalledTimes(1);
    expect(vm.onRoomChange).toHaveBeenNthCalledWith(2, null);
  });

  it("SHOULD toggle counting from the last time done AND show Starts on while it is off", () => {
    const vm = setup();

    expect(screen.getByTestId("routines.taskForm.startsOn")).toBeOnTheScreen();
    expect(screen.queryByTestId("routines.taskForm.lastDoneBefore")).toBeNull();

    fireEvent.press(screen.getByTestId("routines.taskForm.fromLastDone"));

    expect(vm.onScheduleModeChange).toHaveBeenCalledWith(true);
  });

  it("SHOULD show Last time done on WHEN counting from the last time", () => {
    setup({
      floating: true,
      state: {
        ...defaultTaskForm("2026-12-21"),
        lastDoneBefore: "2026-08-12",
        name: "Filter",
        scheduleMode: "FROM_LAST_DONE",
      } as never,
    });

    expect(
      screen.getByTestId("routines.taskForm.lastDoneBefore"),
    ).toBeOnTheScreen();
    expect(screen.queryByTestId("routines.taskForm.startsOn")).toBeNull();
  });

  it("SHOULD disable the switch AND say why for a weekly goal", () => {
    const vm = setup({ canCountFromLastDone: false });

    expect(
      screen.getByText("routines.task.fromLastDone.disabled"),
    ).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId("routines.taskForm.fromLastDone"));

    expect(vm.onScheduleModeChange).not.toHaveBeenCalled();
  });

  it("SHOULD show the maintenance switch with its effective value AND a way back to automatic once a choice is stored", () => {
    const vm = setup({ maintenanceChosen: true, maintenanceValue: true });

    expect(
      screen.getByTestId("routines.taskForm.maintenance").props
        .accessibilityState,
    ).toMatchObject({ checked: true });

    fireEvent.press(screen.getByTestId("routines.taskForm.maintenance"));
    fireEvent.press(screen.getByTestId("routines.taskForm.maintenance.auto"));

    expect(vm.onMaintenanceChange).toHaveBeenCalledWith(false);
    expect(vm.onMaintenanceAutomatic).toHaveBeenCalledTimes(1);
  });

  it("SHOULD show the automatic hint WHEN no choice is stored", () => {
    setup();

    expect(
      screen.getByText("routines.task.maintenance.autoHint"),
    ).toBeOnTheScreen();
    expect(
      screen.queryByTestId("routines.taskForm.maintenance.auto"),
    ).toBeNull();
  });

  it("SHOULD show the next dates panel with its hint", () => {
    setup();

    expect(
      screen.getByTestId("routines.taskForm.preview-value"),
    ).toHaveTextContent("01/15/2027 · 04/15/2027");
    expect(screen.getByText("Fixed dates")).toBeOnTheScreen();
  });
});

describe("the phone sheet (spec 185)", () => {
  it("SHOULD show the room as a picker row AND keep Starts on out of the card", () => {
    setup();

    expect(screen.getByTestId("routines.taskForm.room")).toBeOnTheScreen();
    expect(screen.queryByTestId("routines.taskForm.room.NONE")).toBeNull();
    expect(screen.queryByTestId("routines.taskForm.startsOn")).toBeNull();
    expect(
      screen.getByTestId("routines.taskForm.preview-value"),
    ).toBeOnTheScreen();
  });
});

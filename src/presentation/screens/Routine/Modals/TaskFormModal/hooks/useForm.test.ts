import { act, renderHook } from "@testing-library/react-native";

import useForm from "./useForm";

it("SHOULD start valid only WITH a name", () => {
  const { result } = renderHook(() => useForm("2026-12-21"));

  expect(result.current.isValid).toBe(false);

  act(() => result.current.onNameChange("Dishes"));

  expect(result.current.isValid).toBe(true);
});

it("SHOULD update every field", () => {
  const { result } = renderHook(() => useForm("2026-12-21"));

  act(() => {
    result.current.onAssigneesChange(["u-1"]);
    result.current.onEndChange("2027-01-01");
    result.current.onEveryIntervalChange(4);
    result.current.onEveryUnitChange("YEAR");
    result.current.onFrequencyChange("every");
    result.current.onNotesChange("note");
    result.current.onPeriodChange("EVENING");
    result.current.onStartChange("2026-12-22");
    result.current.onTimeChoiceChange("exact");
    result.current.onTimeTextChange("2000");
    result.current.onTimesChange(3);
    result.current.onWeekdaysChange([2]);
    result.current.onWeeksChange(2);
    result.current.setTriedSave(true);
  });

  expect(result.current.state).toMatchObject({
    assigneeIds: ["u-1"],
    endDate: "2027-01-01",
    everyInterval: 4,
    everyUnit: "YEAR",
    frequency: "every",
    notes: "note",
    period: "EVENING",
    startDate: "2026-12-22",
    timeChoice: "exact",
    times: 3,
    timeText: "20:00",
    weekdays: [2],
    weeks: 2,
  });
  expect(result.current.triedSave).toBe(true);
});

it("SHOULD load a stored task", () => {
  const { result } = renderHook(() => useForm("2026-12-21"));

  act(() => result.current.load({ ...result.current.state, name: "Loaded" }));

  expect(result.current.state.name).toBe("Loaded");
});

describe("rotation (spec 175)", () => {
  function setup() {
    return renderHook(() => useForm("2026-12-21"));
  }

  it("SHOULD take the prepared order AND the first member as the start WHEN switching to Rotation", () => {
    const { result } = setup();

    act(() => result.current.onAssignModeChange("ROTATION", ["u-2", "u-1"]));

    expect(result.current.state).toMatchObject({
      assignMode: "ROTATION",
      rotationMemberIds: ["u-2", "u-1"],
      rotationStartId: "u-2",
    });
  });

  it("SHOULD NOT reset the rotation WHEN Rotation is chosen again", () => {
    const { result } = setup();

    act(() => result.current.onAssignModeChange("ROTATION", ["u-2", "u-1"]));
    act(() => result.current.onRotationOrderChange(["u-1", "u-2"]));
    act(() => result.current.onAssignModeChange("ROTATION", ["u-9"]));

    expect(result.current.state.rotationMemberIds).toEqual(["u-1", "u-2"]);
  });

  it("SHOULD move the start to the first member WHEN the start is removed AND remember a remove", () => {
    const { result } = setup();

    act(() =>
      result.current.onAssignModeChange("ROTATION", ["u-1", "u-2", "u-3"]),
    );
    expect(result.current.rotationRemoved).toBe(false);

    act(() => result.current.onRotationRemove("u-1"));

    expect(result.current.state.rotationStartId).toBe("u-2");
    expect(result.current.rotationRemoved).toBe(true);
  });

  it("SHOULD empty the start WHEN the last member is removed AND add a member once", () => {
    const { result } = setup();

    act(() => result.current.onAssignModeChange("ROTATION", ["u-1"]));
    act(() => result.current.onRotationRemove("u-1"));
    expect(result.current.state.rotationStartId).toBe("");

    act(() => result.current.onRotationAdd("u-3"));
    act(() => result.current.onRotationAdd("u-3"));

    expect(result.current.state.rotationMemberIds).toEqual(["u-3"]);
    expect(result.current.state.rotationStartId).toBe("u-3");
  });

  it("SHOULD force People for once AND the week unit for a weekly goal", () => {
    const { result } = setup();

    act(() => result.current.onAssignModeChange("ROTATION", ["u-1", "u-2"]));
    act(() => result.current.onRotationUnitChange("MONTH"));
    act(() => result.current.onFrequencyChange("timesPerWeek"));
    expect(result.current.state.rotationUnit).toBe("WEEK");

    act(() => result.current.onFrequencyChange("once"));
    expect(result.current.state.assignMode).toBe("ASSIGNEES");
  });

  it("SHOULD set the start", () => {
    const { result } = setup();

    act(() => result.current.onRotationStartChange("u-5"));

    expect(result.current.state.rotationStartId).toBe("u-5");
  });
});

it("SHOULD start at weight 2 AND change it (spec 176)", () => {
  const { result } = renderHook(() => useForm("2026-12-21"));

  expect(result.current.state.weight).toBe(2);
  act(() => result.current.onWeightChange(5));

  expect(result.current.state.weight).toBe(5);
});

it("SHOULD set the room, the mode, the last time done AND the maintenance choice (spec 185)", () => {
  const { result } = renderHook(() => useForm("2026-12-21"));

  act(() => {
    result.current.onRoomChange("room-1");
    result.current.onScheduleModeChange(true);
    result.current.onLastDoneChange("2026-08-12");
    result.current.onMaintenanceChange(false);
  });

  expect(result.current.state).toMatchObject({
    lastDoneBefore: "2026-08-12",
    maintenance: false,
    maintenanceTouched: true,
    roomId: "room-1",
    scheduleMode: "FROM_LAST_DONE",
  });

  act(() => result.current.onMaintenanceAutomatic());

  expect(result.current.state).toMatchObject({
    maintenance: null,
    maintenanceTouched: true,
  });
});

it("SHOULD drop the mode WHEN the frequency cannot count from the last time", () => {
  const { result } = renderHook(() => useForm("2026-12-21"));

  act(() => result.current.onScheduleModeChange(true));
  act(() => result.current.onFrequencyChange("weekdays"));

  expect(result.current.state.scheduleMode).toBe("FROM_LAST_DONE");

  act(() => result.current.onFrequencyChange("timesPerWeek"));

  expect(result.current.state.scheduleMode).toBe("CALENDAR");
});

it("SHOULD move a refused frequency to every day AND the calendar WHEN the goal turns on (spec 191)", () => {
  const { result } = renderHook(() => useForm("2026-12-21"));

  act(() => result.current.onFrequencyChange("timesPerWeek"));
  act(() => result.current.onGoalToggle(true));

  expect(result.current.state).toMatchObject({
    frequency: "daily",
    goalOn: true,
    scheduleMode: "CALENDAR",
  });
});

it("SHOULD be invalid with a goal on AND a whole unit with decimals (spec 191)", () => {
  const { result } = renderHook(() => useForm("2026-12-21"));

  act(() => {
    result.current.onNameChange("Water");
    result.current.onGoalToggle(true);
    result.current.onGoalAmountChange("1.5");
  });

  expect(result.current.isValid).toBe(false);

  act(() => result.current.onGoalAmountChange("8"));

  expect(result.current.isValid).toBe(true);

  act(() => {
    result.current.onGoalUnitChange("CUSTOM");
    result.current.onGoalUnitLabelChange("laps");
    result.current.onGoalStepChange("2");
  });

  expect(result.current.state).toMatchObject({
    goalStep: "2",
    goalUnit: "CUSTOM",
    goalUnitLabel: "laps",
  });
  expect(result.current.isValid).toBe(true);
});

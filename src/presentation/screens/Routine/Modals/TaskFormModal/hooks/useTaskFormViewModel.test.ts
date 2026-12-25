import { act, renderHook } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";

import { modalNavigation } from "@tests/modalNavigation";

import { RoutineRefused } from "@domain/entities/errors";
import { useMutation } from "@infrastructure/fetcher";
import {
  clearTaskFormDraft,
  setTaskFormDraft,
} from "@screens/Routine/hooks/taskFormDraft";
import useRoutineBalance from "@screens/Routine/hooks/useRoutineBalance";
import useRoutineMembers from "@screens/Routine/hooks/useRoutineMembers";
import useRoutineQuery from "@screens/Routine/hooks/useRoutineQuery";
import useRoutineRooms from "@screens/Routine/hooks/useRoutineRooms";

import { routineFixture, taskFixture } from "../../../mocks/fixtures";
import { defaultTaskForm } from "../models/taskFormMapping";
import useTaskFormViewModel from "./useTaskFormViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Routine/hooks/useRoutineQuery");
jest.mock("@screens/Routine/hooks/useRoutineRooms");
jest.mock("@screens/Routine/hooks/useRoutineBalance");
jest.mock("@screens/Routine/hooks/useTaskTurns", () => ({
  __esModule: true,
  default: () => ({ data: undefined }),
}));
jest.mock("@screens/Routine/hooks/useRoutineMembers");
jest.mock("@screens/Routine/hooks/invalidateRoutines", () => jest.fn());
jest.mock("@presentation/i18n", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
  useTranslationLocale: () => ({ getLocale: () => ({ languageTag: "en-US" }) }),
}));
jest.mock("@application/useCases", () => {
  function useCase(name: string) {
    return { execute: jest.fn(), uniqueName: name };
  }

  return {
    useCases: {
      archiveRoutineTaskUseCase: useCase("archive"),
      createRoutineTaskUseCase: useCase("create"),
      deleteRoutineTaskUseCase: useCase("delete"),
      updateRoutineTaskUseCase: useCase("update"),
    },
  };
});

const mutate = jest.fn();
let rooms: unknown[] = [];
const family = routineFixture();
const personal = routineFixture({
  owner: { id: "u-1", name: "", type: "USER" as never },
});

function setup(
  params: Record<string, string> = { routineId: "r-1" },
  mutation: Record<string, unknown> = {},
  item = family,
  members = [{ isSelf: true, name: "Ana", userId: "u-1" }],
) {
  jest.mocked(useLocalSearchParams).mockReturnValue(params);
  jest.mocked(useRoutineQuery).mockReturnValue({
    data: { archivedTasks: [], item, tasks: [taskFixture()] },
  } as never);
  jest.mocked(useRoutineBalance).mockReturnValue({ data: undefined } as never);
  jest
    .mocked(useRoutineRooms)
    .mockReturnValue({ data: { items: rooms, readOnly: false } } as never);
  jest.mocked(useRoutineMembers).mockReturnValue({
    isLoading: false,
    members,
  });
  jest.mocked(useMutation).mockReturnValue({
    error: null,
    isFetching: false,
    mutate,
    status: "idle",
    ...mutation,
  } as never);

  return renderHook(() => useTaskFormViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  rooms = [];
  clearTaskFormDraft();
});

it("SHOULD not save WITHOUT a name", () => {
  const { result } = setup();

  act(() => result.current.onSave());

  expect(mutate).not.toHaveBeenCalled();
  expect(result.current.triedSave).toBe(true);
  expect(result.current.isFamily).toBe(true);
});

it("SHOULD create the task with its frequency, time AND assignees", () => {
  const { result } = setup();

  act(() => {
    result.current.onNameChange("Dishes");
    result.current.onAssigneesChange(["u-1"]);
    result.current.onTimeChoiceChange("exact");
    result.current.onTimeTextChange("2000");
  });
  act(() => result.current.onSave());

  expect(mutate).toHaveBeenCalledWith(
    expect.objectContaining({
      assigneeIds: ["u-1"],
      frequency: { interval: 1, kind: "INTERVAL", unit: "DAY" },
      name: "Dishes",
      time: { kind: "EXACT", time: "20:00" },
    }),
  );
});

it("SHOULD send no assignee on a personal routine", () => {
  const { result } = setup({ routineId: "r-1" }, {}, personal);

  act(() => {
    result.current.onNameChange("Pills");
    result.current.onAssigneesChange(["u-1"]);
  });
  act(() => result.current.onSave());

  expect(result.current.isFamily).toBe(false);
  expect(mutate).toHaveBeenCalledWith(
    expect.objectContaining({ assigneeIds: [] }),
  );
});

it("SHOULD start from the stored task WHEN editing AND build the summary", () => {
  const { result } = setup({ id: "t-1", routineId: "r-1" });

  expect(result.current.isEditing).toBe(true);
  expect(result.current.state.name).toBe("Take out the trash");
  expect(result.current.state.frequency).toBe("weekdays");
  expect(result.current.summaryLine).toContain("20:00");
  expect(result.current.detailLine).toContain("routines.task.next");
});

it("SHOULD archive AND delete the task WHEN editing, after a confirmation", () => {
  const { result } = setup({ id: "t-1", routineId: "r-1" });

  act(() => result.current.onArchive());
  expect(mutate).toHaveBeenCalledWith("t-1");

  act(() => result.current.onDeleteRequest());
  expect(result.current.confirmDelete).toBe(true);
  act(() => result.current.onDeleteConfirm());
  expect(mutate).toHaveBeenCalledTimes(2);
  act(() => result.current.onDeleteCancel());
  expect(result.current.confirmDelete).toBe(false);
});

it("SHOULD close WHEN the write succeeded", () => {
  setup({ routineId: "r-1" }, { status: "success" });

  expect(modalNavigation.closeModal).toHaveBeenCalled();
});

it("SHOULD put a taken name under the name AND other refusals under the form", () => {
  expect(
    setup(
      { routineId: "r-1" },
      { error: new RoutineRefused("TASK_NAME_TAKEN") },
    ).result.current,
  ).toMatchObject({ formError: undefined, nameTaken: true });
  expect(
    setup({ routineId: "r-1" }, { error: new RoutineRefused("TASK_LIMIT") })
      .result.current,
  ).toMatchObject({
    formError: "routines.errors.TASK_LIMIT",
    nameTaken: false,
  });
});

it("SHOULD toggle the date range line AND run the use cases through the mutations", async () => {
  const { useCases } = jest.requireMock("@application/useCases");
  const { result } = setup({ id: "t-1", routineId: "r-1" });

  act(() => result.current.onRangeToggle());
  expect(result.current.rangeOpen).toBe(true);

  const calls = jest.mocked(useMutation).mock.calls;
  const input = {
    frequency: { kind: "ONCE" },
    name: "A",
    startDate: "2026-12-28",
    time: { kind: "ANY" },
  } as never;

  await calls[0][0].fetch(input);
  await calls[1][0].fetch("t-1" as never);
  await calls[2][0].fetch("t-1" as never);

  expect(useCases.updateRoutineTaskUseCase.execute).toHaveBeenCalledWith(
    expect.objectContaining({ id: "t-1", name: "A" }),
  );
  expect(useCases.archiveRoutineTaskUseCase.execute).toHaveBeenCalledWith(
    "t-1",
  );
  expect(useCases.deleteRoutineTaskUseCase.execute).toHaveBeenCalledWith("t-1");

  jest.mocked(useMutation).mockClear();
  setup();
  await jest.mocked(useMutation).mock.calls[0][0].fetch(input);
  expect(useCases.createRoutineTaskUseCase.execute).toHaveBeenCalledWith(
    expect.objectContaining({ name: "A", routineId: "r-1" }),
  );
});

describe("rotation (spec 175)", () => {
  const people = [
    { isSelf: true, name: "Zed", userId: "u-1" },
    { isSelf: false, name: "Bia", userId: "u-2" },
    { isSelf: false, name: "Cris", userId: "u-3" },
  ];

  function rotating(
    params: Record<string, string> = { routineId: "r-1" },
    mutation: Record<string, unknown> = {},
  ) {
    return setup(params, mutation, family, people);
  }

  it("SHOULD pre-fill the rotation with everyone by name WHEN no one is assigned, the start being the first", () => {
    const { result } = rotating();

    act(() => result.current.onAssignModeChange("ROTATION"));

    expect(result.current.state.assignMode).toBe("ROTATION");
    expect(result.current.state.rotationMemberIds).toEqual([
      "u-2",
      "u-3",
      "u-1",
    ]);
    expect(result.current.state.rotationStartId).toBe("u-2");
    expect(result.current.isRotation).toBe(true);
  });

  it("SHOULD pre-fill the rotation with the current assignees in name order", () => {
    const { result } = rotating();

    act(() => result.current.onAssigneesChange(["u-3", "u-1"]));
    act(() => result.current.onAssignModeChange("ROTATION"));

    expect(result.current.state.rotationMemberIds).toEqual(["u-3", "u-1"]);
  });

  it("SHOULD keep the assignees WHEN going back to People", () => {
    const { result } = rotating();

    act(() => result.current.onAssigneesChange(["u-3"]));
    act(() => result.current.onAssignModeChange("ROTATION"));
    act(() => result.current.onAssignModeChange("ASSIGNEES"));

    expect(result.current.state.assigneeIds).toEqual(["u-3"]);
    expect(result.current.isRotation).toBe(false);
  });

  it("SHOULD list the members in order, the ones outside as candidates AND the start options with the anchor date", () => {
    const { result } = rotating();

    act(() => result.current.onAssignModeChange("ROTATION"));
    act(() => result.current.onRotationRemove("u-3"));

    expect(result.current.rotationMembers.map((m) => m.userId)).toEqual([
      "u-2",
      "u-1",
    ]);
    expect(result.current.rotationMembers[0].isStart).toBe(true);
    expect(result.current.rotationMembers[1].name).toBe("routines.task.you");
    expect(result.current.rotationCandidates).toEqual([
      { name: "Cris", userId: "u-3" },
    ]);
    expect(result.current.rotationStartOptions).toHaveLength(2);

    act(() => result.current.onRotationAdd("u-3"));
    expect(result.current.rotationMembers.map((m) => m.userId)).toEqual([
      "u-2",
      "u-1",
      "u-3",
    ]);
  });

  it("SHOULD compute the next 6 turns, today first, AND recompute after a reorder, a start change AND a remove", () => {
    const { result } = rotating();

    act(() => result.current.onAssignModeChange("ROTATION"));

    expect(result.current.rotationNext).toHaveLength(6);
    expect(result.current.rotationNext[0]).toMatchObject({
      isToday: true,
      userId: "u-2",
    });
    expect(result.current.rotationNext.map((turn) => turn.userId)).toEqual([
      "u-2",
      "u-3",
      "u-1",
      "u-2",
      "u-3",
      "u-1",
    ]);

    act(() => result.current.onRotationOrderChange(["u-3", "u-2", "u-1"]));
    act(() => result.current.onRotationStartChange("u-3"));
    expect(result.current.rotationNext[0].userId).toBe("u-3");
    expect(result.current.rotationNext[1].userId).toBe("u-2");

    act(() => result.current.onRotationRemove("u-1"));
    expect(result.current.rotationNext.map((turn) => turn.userId)).toEqual([
      "u-3",
      "u-2",
      "u-3",
      "u-2",
      "u-3",
      "u-2",
    ]);
  });

  it("SHOULD follow the unit: each week keeps one person for the whole week", () => {
    const { result } = rotating();

    act(() => result.current.onAssignModeChange("ROTATION"));
    act(() => result.current.onRotationUnitChange("WEEK"));

    const people = new Map<string, Set<string>>();

    result.current.rotationNext.forEach((turn) => {
      const day = new Date(`${turn.date}T00:00:00Z`);
      const monday = new Date(
        day.getTime() - ((day.getUTCDay() + 6) % 7) * 86_400_000,
      )
        .toISOString()
        .slice(0, 10);

      people.set(monday, (people.get(monday) ?? new Set()).add(turn.userId));
    });

    expect([...people.values()].every((set) => set.size === 1)).toBe(true);
  });

  it("SHOULD force People for a one-time task AND the week unit for a weekly goal", () => {
    const { result } = rotating();

    act(() => result.current.onAssignModeChange("ROTATION"));
    act(() => result.current.onFrequencyChange("timesPerWeek"));

    expect(result.current.state.rotationUnit).toBe("WEEK");
    expect(result.current.unitOptions).toEqual(["WEEK"]);

    act(() => result.current.onFrequencyChange("once"));

    expect(result.current.state.assignMode).toBe("ASSIGNEES");
    expect(result.current.rotationDisabledReason).toBe("ONCE");
    expect(result.current.isRotation).toBe(false);
  });

  it("SHOULD offer the three units for a repeating task", () => {
    const { result } = rotating();

    expect(result.current.unitOptions).toEqual(["OCCURRENCE", "WEEK", "MONTH"]);
    expect(result.current.rotationDisabledReason).toBeNull();
  });

  it("SHOULD show the 'needs 2 people' error right after a remove AND refuse to save with one member", () => {
    const { result } = rotating();

    act(() => result.current.onNameChange("Trash"));
    act(() => result.current.onAssignModeChange("ROTATION"));
    expect(result.current.rotationError).toBe(false);

    act(() => result.current.onRotationRemove("u-2"));
    act(() => result.current.onRotationRemove("u-3"));
    expect(result.current.rotationError).toBe(true);

    act(() => result.current.onSave());
    expect(mutate).not.toHaveBeenCalled();
  });

  it("SHOULD save a rotation task with the ordered members, the start AND no assignees", () => {
    const { result } = rotating();

    act(() => result.current.onNameChange("Trash"));
    act(() => result.current.onAssignModeChange("ROTATION"));
    act(() => result.current.onRotationStartChange("u-3"));
    act(() => result.current.onSave());

    expect(mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        assigneeIds: [],
        rotation: {
          memberIds: ["u-2", "u-3", "u-1"],
          startMemberId: "u-3",
          unit: "OCCURRENCE",
        },
      }),
    );
  });

  it("SHOULD send rotation null WHEN an edit of a rotation task goes back to People", () => {
    jest.mocked(useRoutineQuery).mockReturnValue({
      data: {
        archivedTasks: [],
        item: family,
        tasks: [
          taskFixture({
            assigneeIds: [],
            assignmentMode: "ROTATION",
            rotation: {
              anchorDate: "2026-12-21",
              anchorPosition: 0,
              memberIds: ["u-1", "u-2"],
              unit: "WEEK",
            },
          }),
        ],
      },
    } as never);
    jest.mocked(useLocalSearchParams).mockReturnValue({
      id: "t-1",
      routineId: "r-1",
    });
    jest
      .mocked(useRoutineMembers)
      .mockReturnValue({ isLoading: false, members: people });
    jest.mocked(useMutation).mockReturnValue({
      error: null,
      isFetching: false,
      mutate,
      status: "idle",
    } as never);

    const { result } = renderHook(() => useTaskFormViewModel());

    expect(result.current.state.assignMode).toBe("ROTATION");
    expect(result.current.state.rotationUnit).toBe("WEEK");

    act(() => result.current.onAssignModeChange("ASSIGNEES"));
    act(() => result.current.onSave());

    expect(mutate).toHaveBeenCalledWith(
      expect.objectContaining({ rotation: null }),
    );
  });
});

describe("weight and load (spec 176)", () => {
  beforeEach(() => {
    jest.useFakeTimers({ doNotFake: ["nextTick", "setImmediate"] });
    jest.setSystemTime(new Date(2026, 11, 21, 12));
  });
  afterEach(() => jest.useRealTimers());

  it("SHOULD send the weight of a family task AND show the picker", () => {
    const { result } = setup();

    act(() => {
      result.current.onNameChange("Dishes");
      result.current.onWeightChange(4);
    });
    act(() => result.current.onSave());

    expect(result.current.showWeight).toBe(true);
    expect(result.current.weight).toBe(4);
    expect(mutate).toHaveBeenCalledWith(expect.objectContaining({ weight: 4 }));
  });

  it("SHOULD hide the picker AND send no weight on a personal routine", () => {
    const { result } = setup({ routineId: "r-1" }, {}, personal);

    act(() => result.current.onNameChange("Pills"));
    act(() => result.current.onSave());

    expect(result.current.showWeight).toBe(false);
    expect(mutate).toHaveBeenCalledWith(
      expect.not.objectContaining({ weight: expect.anything() }),
    );
  });

  it("SHOULD read the stored weight on an edit", () => {
    setup({ id: "t-1", routineId: "r-1" });
    jest.mocked(useRoutineQuery).mockReturnValue({
      data: {
        archivedTasks: [],
        item: family,
        tasks: [taskFixture({ weight: 5 })],
      },
    } as never);
    const { result } = renderHook(() => useTaskFormViewModel());

    expect(result.current.weight).toBe(5);
  });

  it("SHOULD compute the load of a daily task live AND say who keeps it", () => {
    const { result } = setup();

    act(() => {
      result.current.onAssigneesChange(["u-1"]);
      result.current.onWeightChange(4);
    });

    expect(result.current.taskLoad).toMatchObject({
      count: 7,
      mode: "ASSIGNEES",
      ownerNames: ["Ana"],
      points: 28,
    });
  });

  it("SHOULD add the cached split of the week to the assignee load", () => {
    const { result } = setup();

    jest.mocked(useRoutineBalance).mockReturnValue({
      data: {
        balance: null,
        familyId: "f-1",
        members: [
          {
            done: 0,
            name: "Ana",
            planned: 10,
            taskCount: 0,
            tasks: [],
            userId: "u-1",
          },
          {
            done: 0,
            name: "Bia",
            planned: 2,
            taskCount: 0,
            tasks: [],
            userId: "u-2",
          },
        ],
        readOnly: false,
        suggestions: [],
        unassigned: { planned: 0, tasks: [] },
        week: { from: "2026-12-21", phase: "CURRENT", to: "2026-12-27" },
      },
    } as never);
    const again = renderHook(() => useTaskFormViewModel());

    act(() => again.result.current.onAssigneesChange(["u-1"]));

    expect(again.result.current.taskLoad.mine).toMatchObject({
      assigneeId: "u-1",
    });
    expect(again.result.current.taskLoad.mineIsSelf).toBe(true);
    expect(result.current.taskLoad.mine).toBeNull();
  });
});

describe("rooms, count from the last time done and maintenance (spec 185)", () => {
  const roomList = [
    {
      color: "#6D28D9",
      icon: "sofa",
      id: "room-1",
      name: "Living room",
      owner: { id: "f-1", type: "FAMILY" },
      position: 1,
      taskCount: 0,
    },
  ];

  beforeEach(() => {
    jest.useFakeTimers({
      doNotFake: [
        "cancelAnimationFrame",
        "cancelIdleCallback",
        "clearImmediate",
        "clearInterval",
        "clearTimeout",
        "nextTick",
        "performance",
        "queueMicrotask",
        "requestAnimationFrame",
        "requestIdleCallback",
        "setImmediate",
        "setInterval",
        "setTimeout",
      ],
      now: new Date(2026, 11, 24, 12),
    });
  });

  afterEach(() => jest.useRealTimers());

  it("SHOULD list the rooms of the routine with No room last AND send the picked room", () => {
    rooms = roomList;
    const { result } = setup();

    expect(result.current.roomChoices.map((choice) => choice.id)).toEqual([
      "room-1",
      null,
    ]);

    act(() => {
      result.current.onNameChange("Filter");
      result.current.onRoomChange("room-1");
    });
    act(() => result.current.onSave());

    expect(mutate).toHaveBeenCalledWith(
      expect.objectContaining({ roomId: "room-1" }),
    );
  });

  it("SHOULD send no room on a create without one AND null to clear it on an edit", () => {
    const created = setup();

    act(() => created.result.current.onNameChange("Filter"));
    act(() => created.result.current.onSave());

    expect(mutate.mock.calls[0][0]).not.toHaveProperty("roomId");

    const edited = setup({ id: "t-1", routineId: "r-1" });

    act(() => edited.result.current.onSave());

    expect(mutate.mock.calls[1][0]).toEqual(
      expect.objectContaining({ roomId: null }),
    );
  });

  it("SHOULD fall back to no room WHEN the chosen room was deleted", () => {
    rooms = roomList;
    const { result } = setup();

    act(() => result.current.onRoomChange("gone"));

    expect(result.current.roomId).toBeNull();
  });

  it("SHOULD show the open date as overdue for 12 Aug + 3 months WHEN today is 24 Dec (AC)", () => {
    const { result } = setup();

    act(() => {
      result.current.onFrequencyChange("every");
      result.current.onEveryUnitChange("MONTH");
      result.current.onEveryIntervalChange(3);
      result.current.onScheduleModeChange(true);
      result.current.onLastDoneChange("2026-08-12");
    });

    expect(result.current.floating).toBe(true);
    expect(result.current.nextDates.value).toBe(
      "routines.task.preview.overdueSince",
    );
    expect(result.current.nextDates.hint).toBe(
      "routines.task.preview.afterDone",
    );
  });

  it("SHOULD show three fixed dates 15 Jan, 15 Apr and 15 Jul for a calendar task starting 15 Jan", () => {
    const { result } = setup();

    act(() => {
      result.current.onFrequencyChange("every");
      result.current.onEveryUnitChange("MONTH");
      result.current.onEveryIntervalChange(3);
      result.current.onStartChange("2027-01-15");
    });

    expect(result.current.nextDates.value).toBe(
      "01/15/2027 · 04/15/2027 · 07/15/2027",
    );
    expect(result.current.nextDates.hint).toBe(
      "routines.task.preview.fixedHint",
    );
  });

  it("SHOULD send the mode AND the last time done, with no start date and no weekdays", () => {
    const { result } = setup();

    act(() => {
      result.current.onNameChange("Filter");
      result.current.onFrequencyChange("weekdays");
      result.current.onWeeksChange(2);
      result.current.onScheduleModeChange(true);
      result.current.onLastDoneChange("2026-12-01");
    });
    act(() => result.current.onSave());

    const body = mutate.mock.calls[0][0];

    expect(body).toEqual(
      expect.objectContaining({
        frequency: {
          interval: 2,
          kind: "INTERVAL",
          unit: "WEEK",
          weekdays: [],
        },
        lastDoneBefore: "2026-12-01",
        scheduleMode: "FROM_LAST_DONE",
      }),
    );
    expect(body).not.toHaveProperty("startDate");
  });

  it("SHOULD NOT save a last time done in the future", () => {
    const { result } = setup();

    act(() => {
      result.current.onNameChange("Filter");
      result.current.onScheduleModeChange(true);
      result.current.onLastDoneChange("2027-01-01");
    });
    act(() => result.current.onSave());

    expect(mutate).not.toHaveBeenCalled();
    expect(result.current.lastDoneError).toBe(true);
  });

  it("SHOULD turn the mode off WHEN the frequency becomes once", () => {
    const { result } = setup();

    act(() => result.current.onScheduleModeChange(true));
    act(() => result.current.onFrequencyChange("once"));

    expect(result.current.floating).toBe(false);
    expect(result.current.canCountFromLastDone).toBe(false);
  });

  it("SHOULD show the effective maintenance, store the choice on a touch AND send null for Back to automatic", () => {
    const { result } = setup({ id: "t-1", routineId: "r-1" });

    expect(result.current.maintenanceValue).toBe(false);
    expect(result.current.maintenanceChosen).toBe(false);

    act(() => result.current.onSave());
    expect(mutate.mock.calls[0][0]).not.toHaveProperty("maintenance");

    act(() => result.current.onMaintenanceChange(true));
    expect(result.current.maintenanceValue).toBe(true);
    expect(result.current.maintenanceChosen).toBe(true);

    act(() => result.current.onMaintenanceAutomatic());
    act(() => result.current.onSave());

    expect(result.current.maintenanceChosen).toBe(false);
    expect(mutate.mock.calls[1][0]).toEqual(
      expect.objectContaining({ maintenance: null }),
    );
  });

  it("SHOULD store maintenance on WHEN opened from New maintenance", () => {
    const { result } = setup({ maintenance: "ON", routineId: "r-1" });

    expect(result.current.state.maintenance).toBe(true);
    expect(result.current.maintenanceChosen).toBe(true);
  });

  it("SHOULD keep what was typed in memory WHEN opening the Rooms modal AND restore it once", () => {
    const first = setup({ routineId: "r-1" });

    act(() => first.result.current.onNameChange("Typed before"));
    act(() => first.result.current.onManageRooms());

    expect(modalNavigation.openModal).toHaveBeenCalledWith("routines_rooms", {
      ownerId: "f-1",
      ownerType: "FAMILY",
    });
    first.unmount();

    const again = setup({ routineId: "r-1" });

    expect(again.result.current.state.name).toBe("Typed before");

    again.unmount();

    expect(setup({ routineId: "r-1" }).result.current.state.name).toBe("");
  });

  it("SHOULD restore the draft over the stored task WHEN editing", () => {
    setTaskFormDraft({
      routineId: "r-1",
      taskId: "t-1",
      values: { ...defaultTaskForm("2026-12-24"), name: "Edited" },
    });

    const { result } = setup({ id: "t-1", routineId: "r-1" });

    expect(result.current.state.name).toBe("Edited");
  });

  it("SHOULD ignore a draft of another form", () => {
    setTaskFormDraft({
      routineId: "other",
      taskId: null,
      values: { ...defaultTaskForm("2026-12-24"), name: "Not mine" },
    });

    const { result } = setup({ routineId: "r-1" });

    expect(result.current.state.name).toBe("");
  });
});

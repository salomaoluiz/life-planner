import { useIsFocused } from "@react-navigation/native";
import { act, renderHook } from "@testing-library/react-native";
import { router, useLocalSearchParams } from "expo-router";

import { modalNavigation } from "@tests/modalNavigation";

import { useUser } from "@application/providers/user";
import { useCases } from "@application/useCases";
import {
  RoutineDay,
  RoutineOccurrence,
} from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { refetchStaleFetcherData, useQuery } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import useMembersByUser from "@screens/Routine/hooks/useMembersByUser";
import useRoutineDay from "@screens/Routine/hooks/useRoutineDay";
import { localToday } from "@screens/Routine/models/dates";

import useTodayViewModel from "./useTodayViewModel";

const mockMutations = {
  dismissToast: jest.fn(),
  markDone: jest.fn(),
  notify: jest.fn(),
  toast: null,
  undo: jest.fn(),
};
const mockUi = {
  group: "PERIOD" as "PERIOD" | "PERSON" | "ROOM",
  onlyMine: false,
  setGroup: jest.fn(),
  setOnlyMine: jest.fn(),
};

jest.mock("@infrastructure/fetcher");
jest.mock("@application/providers/user");
jest.mock("@presentation/hooks/useOwners");
jest.mock("@screens/Routine/hooks/useMembersByUser");
jest.mock("@screens/Routine/hooks/useRoutineDay");
jest.mock("@screens/Routine/hooks/useOccurrenceMutations", () => ({
  __esModule: true,
  default: () => mockMutations,
  TOAST_DURATION_MS: 5000,
}));
jest.mock("./useTodayUiState", () => ({
  __esModule: true,
  default: () => mockUi,
}));
jest.mock("@screens/Routine/hooks/useMinuteClock", () => ({
  __esModule: true,
  default: () => ({ minutes: 13 * 60, today: "2026-12-21" }),
}));
jest.mock("@react-navigation/native", () => ({
  ...jest.requireActual("@react-navigation/native"),
  useIsFocused: jest.fn(() => true),
}));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), setParams: jest.fn() },
  useLocalSearchParams: jest.fn(() => ({})),
}));
jest.mock("@screens/Routine/hooks/useSwapRequests", () => ({
  __esModule: true,
  default: () => ({ data: { incoming: [], outgoing: [] } }),
}));
jest.mock("@screens/Routine/hooks/useRequestMutations", () => ({
  __esModule: true,
  default: () => ({
    accept: jest.fn(),
    back: jest.fn(),
    busy: null,
    cancel: jest.fn(),
    refuse: jest.fn(),
    results: {},
    undo: jest.fn(),
  }),
}));
jest.mock("@application/useCases", () => ({
  useCases: { getRoutinesUseCase: { execute: jest.fn() } },
}));

function dayOf(overrides: Partial<RoutineDay> = {}): RoutineDay {
  return {
    date: "2026-12-21",
    items: [occurrence("a")],
    previous: [],
    previousTotal: 0,
    rooms: [],
    routines: {
      "r-1": {
        color: "#0E6B4F",
        icon: "home",
        name: "House",
        owner: { id: "f-1", name: "Family One", type: OwnerType.FAMILY },
        readOnly: false,
      },
    },
    summary: {
      done: 0,
      due: 1,
      incomingRequests: 0,
      maintenanceOverdue: 0,
      myOverdue: 0,
      skipped: 0,
    },
    timeZone: "UTC",
    today: "2026-12-21",
    upcoming: [],
    weekGoals: [],
    ...overrides,
  };
}

function occurrence(
  taskId: string,
  overrides: Partial<RoutineOccurrence> = {},
): RoutineOccurrence {
  return {
    canRequest: false,
    dueDate: "2026-12-21",
    maintenance: false,
    mark: null,
    missedOn: null,
    override: null,
    ownerUserId: null,
    request: null,
    roomId: null,
    routineId: "r-1",
    state: "PENDING",
    stockItems: [],
    stockMode: "AUTO",
    task: {
      assigneeIds: ["u-1"],
      assignmentMode: "ASSIGNEES",
      frequencyKind: "INTERVAL",
      name: `Task ${taskId}`,
      rotationNext: null,
      rotationUnit: null,
      time: { kind: "ANY" },
      weight: 2,
    },
    taskId,
    turnUserId: null,
    week: null,
    ...overrides,
  };
}

const refetch = jest.fn();

function setup(
  day: RoutineDay | undefined = dayOf(),
  owners = [
    { archived: false, id: "u-1", name: "Ana", type: OwnerType.USER },
    { archived: false, id: "f-1", name: "Family One", type: OwnerType.FAMILY },
  ],
) {
  jest.mocked(useUser).mockReturnValue({
    data: { profile: { id: "u-1", name: "Ana" } },
  } as never);
  jest.mocked(useOwners).mockReturnValue({ data: owners } as never);
  jest.mocked(useMembersByUser).mockReturnValue(new Map());
  jest.mocked(useRoutineDay).mockReturnValue({
    data: day,
    error: null,
    isFetching: false,
    refetch,
  } as never);
  jest
    .mocked(useQuery)
    .mockReturnValue({ data: undefined, isFetching: false } as never);

  return renderHook(() => useTodayViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
  mockUi.group = "PERIOD";
  mockUi.onlyMine = false;
});

afterEach(() => jest.useRealTimers());

it("SHOULD build the sections of the day AND the progress", () => {
  const { result } = setup(
    dayOf({
      items: [
        occurrence("a"),
        occurrence("b", {
          mark: {
            doneById: "u-1",
            doneOn: "2026-12-21",
            id: "m",
            markedAt: "2026-12-21T10:00:00Z",
            markedById: "u-1",
            note: null,
            skipReason: null,
            skipReasonKey: null,
            status: "DONE",
            turnUserId: null,
            weight: null,
          },
        }),
      ],
    }),
  );

  expect(result.current.sections.map((section) => section.key)).toEqual([
    "ANY",
  ]);
  expect(result.current.done).toHaveLength(1);
  expect(result.current.progress).toEqual({ done: 1, skipped: 0, total: 2 });
  expect(result.current.isToday).toBe(true);
  expect(result.current.doneOpen).toBeUndefined();
});

it("SHOULD show the owner chips only with more than one owner", () => {
  expect(setup().result.current.chips.map((chip) => chip.id)).toEqual([
    "all",
    "personal",
    "f-1",
  ]);
  expect(
    setup(dayOf(), [
      { archived: false, id: "u-1", name: "Ana", type: OwnerType.USER },
    ]).result.current.chips,
  ).toEqual([]);
});

describe("days", () => {
  it("SHOULD move one day with the arrows AND ask for that day", () => {
    const { result } = setup();

    act(() => result.current.onNext());

    expect(useRoutineDay).toHaveBeenLastCalledWith({ date: "2026-12-22" });
  });

  it("SHOULD clamp the arrows at 7 days back and 7 ahead", () => {
    const back = setup(dayOf({ date: "2026-12-14" }));
    const ahead = setup(dayOf({ date: "2026-12-28" }));

    expect(back.result.current.canGoPrev).toBe(false);
    expect(back.result.current.canGoNext).toBe(true);
    expect(ahead.result.current.canGoNext).toBe(false);
    expect(ahead.result.current.canGoPrev).toBe(true);
  });

  it("SHOULD show the future banner AND go back to today", () => {
    const { result } = setup(dayOf({ date: "2026-12-24" }));

    expect(result.current.banner).toBe(true);
    expect(result.current.isToday).toBe(false);

    act(() => result.current.backToToday());

    expect(useRoutineDay).toHaveBeenLastCalledWith({ date: undefined });
  });
});

describe("ticking", () => {
  it("SHOULD mark an open row AND undo a marked one, never in a read-only family", () => {
    const { result } = setup();
    const open = result.current.sections[0].rows[0];

    act(() => result.current.onCheck(open));
    expect(mockMutations.markDone).toHaveBeenCalledWith(open.occurrence);

    act(() => result.current.onCheck({ ...open, marked: true }));
    expect(mockMutations.undo).toHaveBeenCalledWith(open.occurrence);

    mockMutations.markDone.mockClear();
    act(() => result.current.onCheck({ ...open, readOnly: true }));
    expect(mockMutations.markDone).not.toHaveBeenCalled();
  });

  it("SHOULD do a next-day occurrence now", () => {
    const { result } = setup(
      dayOf({ upcoming: [occurrence("n", { dueDate: "2026-12-22" })] }),
    );

    act(() => result.current.onDoNow(result.current.next[0]));

    expect(mockMutations.markDone).toHaveBeenCalledWith(
      expect.objectContaining({ dueDate: "2026-12-22", taskId: "n" }),
    );
  });
});

describe("menu actions (the push waits one tick after the menu closed)", () => {
  it.each([
    ["onSkip", "routines_skip"],
    ["onMarkBy", "routines_mark_by"],
    ["onMarkNote", "routines_mark_done"],
  ] as const)("SHOULD open the modal of %s", (action, modal) => {
    const { result } = setup();
    const open = result.current.sections[0].rows[0];

    act(() => result.current[action](open));
    expect(modalNavigation.openModal).not.toHaveBeenCalled();

    act(() => {
      jest.advanceTimersByTime(0);
    });

    expect(modalNavigation.openModal).toHaveBeenCalledWith(modal, {
      date: "2026-12-21",
      dueDate: "2026-12-21",
      ownerId: "f-1",
      routineId: "r-1",
      taskId: "a",
    });
  });

  it("SHOULD open the history of the task one tick after the menu closed (spec 182)", () => {
    const { result } = setup();

    act(() => result.current.onViewHistory(result.current.sections[0].rows[0]));
    expect(router.push).not.toHaveBeenCalled();

    act(() => {
      jest.advanceTimersByTime(0);
    });

    expect(router.push).toHaveBeenCalledWith("/routines/tasks/a/history");
  });

  it("SHOULD open the task form of the routine", () => {
    const { result } = setup();

    act(() => result.current.onOpenTask(result.current.sections[0].rows[0]));
    act(() => {
      jest.advanceTimersByTime(0);
    });

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "routines_task_form",
      {
        id: "a",
        routineId: "r-1",
      },
    );
  });
});

describe("states", () => {
  it("SHOULD be loading WITHOUT data AND empty WITH an empty day", () => {
    jest.mocked(useRoutineDay).mockReturnValue({
      data: undefined,
      error: null,
      isFetching: true,
      refetch,
    } as never);
    jest
      .mocked(useQuery)
      .mockReturnValue({ data: undefined, isFetching: false } as never);
    jest.mocked(useUser).mockReturnValue({
      data: { profile: { id: "u-1" } },
    } as never);
    jest.mocked(useOwners).mockReturnValue({ data: [] } as never);
    jest.mocked(useMembersByUser).mockReturnValue(new Map());

    expect(renderHook(() => useTodayViewModel()).result.current.isLoading).toBe(
      true,
    );

    const empty = setup(dayOf({ items: [] }));

    expect(empty.result.current.isEmpty).toBe(true);
    expect(empty.result.current.noRoutines).toBe(false);
  });

  it("SHOULD tell there are no routines at all WHEN the empty day has none", () => {
    const { result } = renderHook(() => {
      jest.mocked(useUser).mockReturnValue({
        data: { profile: { id: "u-1" } },
      } as never);
      jest.mocked(useOwners).mockReturnValue({ data: [] } as never);
      jest.mocked(useMembersByUser).mockReturnValue(new Map());
      jest.mocked(useRoutineDay).mockReturnValue({
        data: dayOf({ items: [] }),
        error: null,
        isFetching: false,
        refetch,
      } as never);
      jest.mocked(useQuery).mockReturnValue({
        data: { counts: { active: 0, archived: 0 } },
        isFetching: false,
      } as never);

      return useTodayViewModel();
    });

    expect(result.current.noRoutines).toBe(true);
  });

  it("SHOULD show the load error only WITHOUT data", () => {
    jest.mocked(useRoutineDay).mockReturnValue({
      data: undefined,
      error: new Error("x"),
      isFetching: false,
      refetch,
    } as never);
    jest.mocked(useUser).mockReturnValue({
      data: { profile: { id: "u-1" } },
    } as never);
    jest.mocked(useOwners).mockReturnValue({ data: [] } as never);
    jest.mocked(useMembersByUser).mockReturnValue(new Map());
    jest
      .mocked(useQuery)
      .mockReturnValue({ data: undefined, isFetching: false } as never);

    expect(renderHook(() => useTodayViewModel()).result.current.errorKey).toBe(
      "routines.today.errorLoad",
    );
  });
});

it("SHOULD toggle the done section against what is shown now", () => {
  const { result } = setup();

  act(() => result.current.onToggleDone(false));
  expect(result.current.doneOpen).toBe(true);

  act(() => result.current.onToggleDone(true));
  expect(result.current.doneOpen).toBe(false);
});

it("SHOULD hand the grouping AND only mine to the device state", () => {
  const { result } = setup();

  act(() => result.current.onGroupChange("PERSON"));
  act(() => result.current.onOnlyMineChange());

  expect(mockUi.setGroup).toHaveBeenCalledWith("PERSON");
  expect(mockUi.setOnlyMine).toHaveBeenCalledWith(true);

  act(() => result.current.onGroupChange("ROOM"));

  expect(mockUi.setGroup).toHaveBeenCalledWith("ROOM");
});

it("SHOULD group by room with the rooms in order, the done rows inside their card AND no done section (spec 185)", () => {
  mockUi.group = "ROOM";
  const done = occurrence("b", {
    mark: {
      doneById: "u-1",
      doneOn: "2026-12-21",
      id: "m-1",
      markedAt: "2026-12-21T10:00:00Z",
      markedById: "u-1",
      note: null,
      skipReason: null,
      skipReasonKey: null,
      status: "DONE",
      turnUserId: null,
      weight: null,
    },
    roomId: "room-1",
    state: "DONE",
  });
  const { result } = setup(
    dayOf({
      items: [
        occurrence("a", { roomId: "room-1" }),
        done,
        occurrence("c", { roomId: null }),
      ],
      rooms: [
        {
          color: "#C2410C",
          icon: "silverware-fork-knife",
          id: "room-1",
          name: "Kitchen",
          position: 0,
        },
      ],
    }),
  );

  expect(result.current.sections).toEqual([]);
  expect(result.current.done).toEqual([]);
  expect(result.current.roomGroups.map((group) => group.key)).toEqual([
    "room-1",
    "NONE",
  ]);
  expect(result.current.roomGroups[0]).toMatchObject({
    dot: "#C2410C",
    name: "Kitchen",
  });
  expect(result.current.roomGroups[0].rows).toHaveLength(2);
  expect(result.current.roomGroups[0].count).toContain(
    "routines.today.groupRoomCount",
  );
  expect(result.current.roomGroups[1].name).toBe("routines.today.noRoom");
});

it("SHOULD group by person with the section titles", () => {
  mockUi.group = "PERSON";
  const { result } = setup(
    dayOf({
      items: [
        occurrence("a", {
          task: { ...occurrence("a").task, assigneeIds: [] },
        }),
      ],
    }),
  );

  expect(result.current.sections.map((section) => section.key)).toEqual([
    "ANY_MEMBER",
  ]);
  expect(result.current.sections[0].title).toContain("routines.today.section");
});

describe("navigation AND small actions", () => {
  it("SHOULD go back one day, retry, undo, toggle the next days AND open the routines", async () => {
    const { result } = setup();
    const open = result.current.sections[0].rows[0];

    act(() => result.current.onPrev());
    expect(useRoutineDay).toHaveBeenLastCalledWith({ date: "2026-12-20" });

    await act(async () => result.current.onRetry());
    expect(refetch).toHaveBeenCalled();

    act(() => result.current.onUndo({ ...open, marked: true }));
    expect(mockMutations.undo).toHaveBeenCalledWith(open.occurrence);

    act(() => result.current.onToggleNext());
    expect(result.current.nextOpen).toBe(true);

    act(() => result.current.onNewRoutine());
    expect(router.push).toHaveBeenCalledWith("/routines");
  });

  it("SHOULD filter by an owner AND go back to all of them", () => {
    const { result } = setup();

    act(() => result.current.onOwnerChange("f-1"));
    expect(result.current.ownerFilter).toBe("f-1");
    expect(result.current.sections).toHaveLength(1);

    act(() => result.current.onOwnerChange("u-1"));
    expect(result.current.sections).toEqual([]);
  });

  it("SHOULD ignore a next-day item that is no longer there", () => {
    const { result } = setup();

    act(() =>
      result.current.onDoNow({
        dueDate: "2026-12-30",
        label: "",
        name: "",
        readOnly: false,
        routineColor: "",
        routineIcon: "",
        taskId: "gone",
      }),
    );

    expect(mockMutations.markDone).not.toHaveBeenCalled();
  });

  it("SHOULD read an unknown group as by period", () => {
    const { result } = setup();

    act(() => result.current.onGroupChange("PERIOD"));
    act(() => result.current.onGroupChange("whatever"));

    expect(mockUi.setGroup).toHaveBeenNthCalledWith(1, "PERIOD");
    expect(mockUi.setGroup).toHaveBeenNthCalledWith(2, "PERIOD");
  });

  it("SHOULD refetch the stale data only WHEN focused", () => {
    setup();
    expect(refetchStaleFetcherData).toHaveBeenCalledTimes(1);

    jest.mocked(useIsFocused).mockReturnValue(false);
    setup();
    expect(refetchStaleFetcherData).toHaveBeenCalledTimes(1);
    jest.mocked(useIsFocused).mockReturnValue(true);
  });

  it("SHOULD read the routines of the empty-day check through the use case", async () => {
    setup();
    const options = jest.mocked(useQuery).mock.calls[0][0];

    await options.fetch();

    expect(useCases.getRoutinesUseCase.execute).toHaveBeenCalledWith({
      archived: false,
    });
  });
});

describe("previous days, week goals AND people", () => {
  const goal = occurrence("g", {
    mark: {
      doneById: "u-1",
      doneOn: "2026-12-21",
      id: "m",
      markedAt: "2026-12-21T10:00:00Z",
      markedById: "u-1",
      note: null,
      skipReason: null,
      skipReasonKey: null,
      status: "DONE",
      turnUserId: null,
      weight: null,
    },
    week: { done: 1, target: 3 },
  });

  it("SHOULD list the previous days AND the week goals with their counters", () => {
    const { result } = setup(
      dayOf({
        previous: [occurrence("p", { dueDate: "2026-12-19" })],
        weekGoals: [goal, { ...goal, taskId: "g2", week: null }],
      }),
    );

    expect(result.current.previous).toHaveLength(1);
    expect(result.current.weekGoals.map((row) => row.meta)).toEqual([
      'routines.today.weekGoalMeta {"done":1,"target":3}',
      'routines.today.weekGoalMeta {"done":0,"target":0}',
    ]);
  });

  it("SHOULD title the person sections: you, a member AND a former member", () => {
    mockUi.group = "PERSON";
    jest.mocked(useMembersByUser).mockReturnValue(new Map());
    const day = dayOf({
      items: [
        occurrence("a", {
          task: { ...occurrence("a").task, assigneeIds: ["u-1"] },
        }),
        occurrence("b", {
          task: { ...occurrence("b").task, assigneeIds: ["u-2"] },
        }),
        occurrence("c", {
          task: { ...occurrence("c").task, assigneeIds: ["u-gone"] },
        }),
      ],
    });
    const { result } = setup(day);

    expect(result.current.sections.map((section) => section.key)).toEqual([
      "ME",
      "u-2",
      "u-gone",
    ]);
    expect(result.current.sections[0].title).toContain("routines.today.you");
    expect(
      result.current.sections.map((section) => section.title).join("|"),
    ).toContain("routines.formerMember");
  });

  it("SHOULD name a known member WHEN grouping by person", () => {
    mockUi.group = "PERSON";
    const { result } = renderHook(() => {
      jest.mocked(useUser).mockReturnValue({
        data: { profile: { id: "u-1" } },
      } as never);
      jest.mocked(useOwners).mockReturnValue({ data: undefined } as never);
      jest
        .mocked(useMembersByUser)
        .mockReturnValue(new Map([["u-2", { name: "Marina" }]]));
      jest.mocked(useRoutineDay).mockReturnValue({
        data: dayOf({
          items: [
            occurrence("b", {
              task: { ...occurrence("b").task, assigneeIds: ["u-2"] },
            }),
          ],
        }),
        error: null,
        isFetching: false,
        refetch,
      } as never);
      jest
        .mocked(useQuery)
        .mockReturnValue({ data: undefined, isFetching: false } as never);

      return useTodayViewModel();
    });

    expect(result.current.sections[0].title).toContain("Marina");
    expect(result.current.chips).toEqual([]);
  });

  it("SHOULD work WITHOUT a user profile", () => {
    const { result } = renderHook(() => {
      jest.mocked(useUser).mockReturnValue({ data: undefined } as never);
      jest.mocked(useOwners).mockReturnValue({ data: [] } as never);
      jest.mocked(useMembersByUser).mockReturnValue(new Map());
      jest.mocked(useRoutineDay).mockReturnValue({
        data: dayOf(),
        error: null,
        isFetching: false,
        refetch,
      } as never);
      jest
        .mocked(useQuery)
        .mockReturnValue({ data: undefined, isFetching: false } as never);

      return useTodayViewModel();
    });

    expect(result.current.sections).toHaveLength(1);
  });

  it("SHOULD sort the family chips: active first, then by name, AND skip the personal chip without a personal owner", () => {
    const { result } = setup(dayOf(), [
      { archived: true, id: "f-3", name: "Old", type: OwnerType.FAMILY },
      { archived: false, id: "f-2", name: "Zed", type: OwnerType.FAMILY },
      { archived: false, id: "f-1", name: "Alpha", type: OwnerType.FAMILY },
    ]);

    expect(result.current.chips.map((chip) => chip.id)).toEqual([
      "all",
      "f-1",
      "f-2",
      "f-3",
    ]);
  });

  it("SHOULD sort the members by name", () => {
    mockUi.group = "PERSON";
    setup();
    jest.mocked(useMembersByUser).mockReturnValue(
      new Map([
        ["u-2", { name: "Bia" }],
        ["u-3", { name: "Zoe" }],
      ]),
    );
    jest.mocked(useRoutineDay).mockReturnValue({
      data: dayOf({
        items: ["u-3", "u-2"].map((id) =>
          occurrence(id, {
            task: { ...occurrence(id).task, assigneeIds: [id] },
          }),
        ),
      }),
      error: null,
      isFetching: false,
      refetch,
    } as never);
    const { result } = renderHook(() => useTodayViewModel());

    expect(result.current.sections.map((section) => section.key)).toEqual([
      "u-2",
      "u-3",
    ]);
  });
});

describe("rotation (spec 175 FR 19)", () => {
  function rotating(taskId: string, turn: string) {
    const base = occurrence(taskId);

    return {
      ...base,
      ownerUserId: turn,
      task: {
        ...base.task,
        assigneeIds: [],
        assignmentMode: "ROTATION" as const,
      },
      turnUserId: turn,
    };
  }

  it("SHOULD put a rotation row only in the section of its turn person, with the turn badge", () => {
    mockUi.group = "PERSON";
    const { result } = setup(
      dayOf({ items: [rotating("mine", "u-1"), rotating("hers", "u-2")] }),
    );

    expect(
      result.current.sections.map((section) => [
        section.key,
        section.rows.map((row) => row.taskId),
      ]),
    ).toEqual([
      ["ME", ["mine"]],
      ["u-2", ["hers"]],
    ]);
    expect(result.current.sections[0].rows[0].turn?.badge).toBe("mine");
    expect(result.current.sections[1].rows[0].turn?.badge).toBe("other");
  });

  it("SHOULD hide the other person's rotation row with only mine, in the day AND the next days", () => {
    mockUi.onlyMine = true;
    const { result } = setup(
      dayOf({
        items: [rotating("mine", "u-1"), rotating("hers", "u-2")],
        upcoming: [rotating("next-hers", "u-2"), rotating("next-mine", "u-1")],
      }),
    );

    expect(
      result.current.sections.flatMap((section) =>
        section.rows.map((row) => row.taskId),
      ),
    ).toEqual(["mine"]);
    expect(result.current.next.map((row) => row.taskId)).toEqual(["next-mine"]);
  });
});

describe("overdue shortcuts (spec 179)", () => {
  it("SHOULD offer see all overdue WHEN there are earlier days beyond the list AND open the Overdue screen", () => {
    const { result } = setup(dayOf({ previousTotal: 5 }));

    expect(result.current.previousSeeAll).toContain("previousSeeAll");

    result.current.onSeeAllOverdue();

    expect(router.push).toHaveBeenCalledWith("/routines/overdue");
  });

  it("SHOULD not offer see all overdue WHEN there is nothing earlier OR there is no read yet", () => {
    expect(
      setup(dayOf({ previousTotal: 0 })).result.current.previousSeeAll,
    ).toBeNull();
    expect(setup(undefined).result.current.previousSeeAll).toBeNull();
  });
});

describe("the task param (spec 180)", () => {
  afterEach(() => {
    jest.useRealTimers();
    jest.mocked(useLocalSearchParams).mockReturnValue({});
  });

  it("SHOULD select the date, focus the task for 2 seconds AND clear the params", () => {
    jest.useFakeTimers();
    jest
      .mocked(useLocalSearchParams)
      .mockReturnValue({ date: "2026-12-22", task: "a" } as never);

    const { result } = setup();

    expect(useRoutineDay).toHaveBeenLastCalledWith({ date: "2026-12-22" });
    expect(result.current.focus).toEqual({
      dueDate: "2026-12-22",
      taskId: "a",
    });
    expect(router.setParams).toHaveBeenCalledWith({
      comments: undefined,
      date: undefined,
      request: undefined,
      task: undefined,
    });

    act(() => {
      jest.advanceTimersByTime(2000);
    });

    expect(result.current.focus).toBeNull();
  });

  it("SHOULD NOT focus anything WHEN there is no task", () => {
    jest
      .mocked(useLocalSearchParams)
      .mockReturnValue({ date: "2026-12-22" } as never);

    expect(setup().result.current.focus).toBeNull();
  });

  it("SHOULD open the conversation once WHEN the push link says comments=1 (spec 190)", () => {
    jest.useFakeTimers();
    const today = localToday();
    jest.mocked(useLocalSearchParams).mockReturnValue({
      comments: "1",
      date: today,
      task: "a",
    } as never);

    setup();
    act(() => {
      jest.runOnlyPendingTimers();
    });

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "routines_comments",
      { date: today, dueDate: today, taskId: "a" },
    );
    expect(router.setParams).toHaveBeenCalledWith(
      expect.objectContaining({ comments: undefined }),
    );
  });

  it("SHOULD open the task history with the conversation WHEN the date is outside the day read (spec 190)", () => {
    jest.useFakeTimers();
    jest.mocked(useLocalSearchParams).mockReturnValue({
      comments: "1",
      date: "2020-01-05",
      task: "a",
    } as never);

    setup();
    act(() => {
      jest.runAllTimers();
    });

    expect(router.push).toHaveBeenCalledWith("/routines/tasks/a/history");
    expect(router.push).toHaveBeenCalledWith({
      params: { dueDate: "2020-01-05", taskId: "a" },
      pathname: "/routines/tasks/a/history/routines_comments",
    });
    expect(modalNavigation.openModal).not.toHaveBeenCalledWith(
      "routines_comments",
      expect.anything(),
    );
  });

  it("SHOULD open the comments from the badge AND the menu item (spec 190)", () => {
    jest.useFakeTimers();
    const { result } = setup();

    act(() => {
      result.current.onComments({
        dueDate: "2026-12-22",
        occurrence: { routineId: "r-1" },
        taskId: "a",
      } as never);
      jest.runOnlyPendingTimers();
    });

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "routines_comments",
      expect.objectContaining({ dueDate: "2026-12-22", taskId: "a" }),
    );
  });
});

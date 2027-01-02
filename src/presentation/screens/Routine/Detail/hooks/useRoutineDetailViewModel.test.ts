import { act, renderHook } from "@testing-library/react-native";
import { router, useLocalSearchParams } from "expo-router";

import { modalNavigation } from "@tests/modalNavigation";

import { useCases } from "@application/useCases";
import { RoutineRefused } from "@domain/entities/errors";
import { useMutation } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import { setRoutineFlash } from "@screens/Routine/hooks/routineFlash";
import useRoutineMembers from "@screens/Routine/hooks/useRoutineMembers";
import useRoutineOverdue from "@screens/Routine/hooks/useRoutineOverdue";
import useRoutineQuery from "@screens/Routine/hooks/useRoutineQuery";
import useRoutineRooms from "@screens/Routine/hooks/useRoutineRooms";

import {
  ownersFixture,
  routineFixture,
  taskFixture,
} from "../../mocks/fixtures";
import useRoutineDetailViewModel from "./useRoutineDetailViewModel";

jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn() },
  useLocalSearchParams: jest.fn(),
}));
jest.mock("@infrastructure/fetcher");
jest.mock("@presentation/hooks/useOwners");
jest.mock("@screens/Routine/hooks/useRoutineQuery");
jest.mock("@screens/Routine/hooks/useRoutineOverdue");
jest.mock("@screens/Routine/hooks/useRoutineMembers");
jest.mock("@screens/Routine/hooks/useRoutineRooms");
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
      archiveRoutineUseCase: useCase("archive"),
      deleteRoutineUseCase: useCase("delete"),
      moveRoutineToFamilyUseCase: useCase("move"),
      reactivateRoutineTaskUseCase: useCase("reactivateTask"),
      reactivateRoutineUseCase: useCase("reactivate"),
    },
  };
});

const mutate = jest.fn();
const detail = {
  archivedTasks: [{ archivedAt: "2026-11-10T00:00:00Z", id: "a", name: "Old" }],
  commentCount: 27,
  item: routineFixture(),
  markCount: 12,
  tasks: [taskFixture(), taskFixture({ id: "t-2", name: "Dishes" })],
};

const personal = {
  ...detail,
  item: routineFixture({
    assigneeIds: [],
    owner: { id: "u-1", name: "", type: "USER" as never },
  }),
};

function setup(
  data: unknown = detail,
  mutation: Record<string, unknown> = {},
  owners = [...ownersFixture],
) {
  jest.mocked(useLocalSearchParams).mockReturnValue({ id: "r-1" });
  jest.mocked(useOwners).mockReturnValue({ data: owners } as never);
  jest
    .mocked(useRoutineQuery)
    .mockReturnValue({ data, isFetching: false, refetch: jest.fn() } as never);
  jest.mocked(useRoutineMembers).mockReturnValue({
    isLoading: false,
    members: [{ isSelf: true, name: "Ana", userId: "u-1" }],
  });
  jest.mocked(useRoutineOverdue).mockReturnValue({ data: undefined } as never);
  jest.mocked(useMutation).mockReturnValue({
    error: null,
    isFetching: false,
    mutate,
    status: "idle",
    ...mutation,
  } as never);

  return renderHook(() => useRoutineDetailViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(useRoutineRooms).mockReturnValue({ data: undefined } as never);
});

it("SHOULD build the task rows AND the totals of the delete message", () => {
  const { result } = setup();

  expect(result.current.tasks.map((task) => task.name)).toEqual([
    "Take out the trash",
    "Dishes",
  ]);
  expect(result.current.taskTotal).toBe(3);
  expect(result.current.markTotal).toBe(12);
  expect(result.current.commentTotal).toBe(27);
  expect(result.current.writable).toBe(true);
});

it("SHOULD read the turn alerts of a family routine AND say them per task (spec 179)", () => {
  const { result } = setup();

  jest.mocked(useRoutineOverdue).mockReturnValue({
    data: {
      alerts: [
        {
          count: 3,
          dueDates: [],
          routineId: "r-1",
          taskId: "t-2",
          taskName: "Dishes",
          userId: "u-1",
        },
        {
          count: 4,
          dueDates: [],
          routineId: "other",
          taskId: "t-9",
          taskName: "Other",
          userId: "u-1",
        },
      ],
    },
  } as never);

  const next = renderHook(() => useRoutineDetailViewModel());

  expect(useRoutineOverdue).toHaveBeenCalledWith(
    expect.objectContaining({ enabled: true }),
  );
  expect(Object.keys(next.result.current.alertLines)).toEqual(["t-2"]);
  expect(next.result.current.alertLines["t-2"]).toBe("routines.alert.line");
  expect(result.current.alertLines).toEqual({});
});

it("SHOULD NOT read the overdue for a personal routine (spec 179)", () => {
  setup(personal);

  expect(useRoutineOverdue).toHaveBeenCalledWith(
    expect.objectContaining({ enabled: false }),
  );
});

it("SHOULD open the forms with the routine AND task ids", () => {
  const { result } = setup();

  result.current.onEdit();
  result.current.onNewTask();
  result.current.onTaskPress("t-2");

  expect(modalNavigation.openModal).toHaveBeenCalledWith(
    "routines_routine_form",
    { id: "r-1" },
  );
  expect(modalNavigation.openModal).toHaveBeenCalledWith("routines_task_form", {
    routineId: "r-1",
  });
  expect(modalNavigation.openModal).toHaveBeenCalledWith("routines_task_form", {
    id: "t-2",
    routineId: "r-1",
  });
});

it("SHOULD archive, reactivate AND reactivate a task through the mutations", () => {
  const { result } = setup();

  result.current.onArchive();
  result.current.onReactivate();
  result.current.onReactivateTask("a");

  expect(mutate).toHaveBeenCalledWith("r-1");
  expect(mutate).toHaveBeenCalledWith("a");
});

it("SHOULD ask before deleting AND go back to the list after it", () => {
  const { rerender, result } = setup();

  act(() => result.current.onDeleteRequest());
  expect(result.current.confirm).toBe("delete");

  act(() => result.current.onDeleteConfirm());
  expect(mutate).toHaveBeenCalledWith("r-1");

  act(() => result.current.onConfirmCancel());
  expect(result.current.confirm).toBeUndefined();

  jest.mocked(useMutation).mockReturnValue({
    error: null,
    isFetching: false,
    mutate,
    status: "success",
  } as never);
  rerender({});
  expect(router.replace).toHaveBeenCalledWith("/routines");
});

it("SHOULD move to the only family after a confirmation", () => {
  const { result } = setup(personal);

  expect(result.current.canMove).toBe(true);
  act(() => result.current.onMoveRequest());
  expect(result.current.confirm).toBe("move");
  expect(result.current.moveFamilyName).toBe("Family One");

  act(() => result.current.onMoveConfirm());
  expect(mutate).toHaveBeenCalledWith({
    familyId: "f-1",
    id: "r-1",
    locale: "en-US",
  });
});

it("SHOULD open the family picker WHEN there are several families", () => {
  const { result } = setup(personal, {}, [
    ...ownersFixture,
    { archived: false, id: "f-2", name: "Family Two", type: "FAMILY" as never },
  ]);

  act(() => result.current.onMoveRequest());

  expect(modalNavigation.openModal).toHaveBeenCalledWith(
    "routines_move_family",
    { id: "r-1" },
  );
});

it("SHOULD not move a family routine, an archived one OR WITHOUT a family", () => {
  expect(setup(personal).result.current.canMove).toBe(true);
  expect(setup(detail).result.current.canMove).toBe(false);
  expect(setup(personal, {}, [ownersFixture[0]]).result.current.canMove).toBe(
    false,
  );
  expect(
    setup({
      ...personal,
      item: { ...personal.item, archivedAt: "2026-12-01T00:00:00Z" },
    }).result.current.writable,
  ).toBe(false);
  expect(
    setup({ ...detail, item: routineFixture({ readOnly: true }) }).result
      .current.writable,
  ).toBe(false);
});

it("SHOULD show the message of a refused action AND open and close the menu", () => {
  const { result } = setup(detail, {
    error: new RoutineRefused("ROUTINE_LIMIT"),
  });

  expect(result.current.actionError).toBe("routines.errors.ROUTINE_LIMIT");

  act(() => result.current.onMenuOpen());
  expect(result.current.menuOpen).toBe(true);
  act(() => result.current.onMenuClose());
  expect(result.current.menuOpen).toBe(false);
  act(() => result.current.onArchivedToggle());
  expect(result.current.archivedOpen).toBe(true);
});

it("SHOULD flag the loading AND the error states", () => {
  jest.mocked(useRoutineQuery).mockReturnValue({
    data: undefined,
    error: new Error("x"),
    isFetching: false,
    refetch: jest.fn(),
  } as never);
  jest.mocked(useOwners).mockReturnValue({ data: [] } as never);
  jest
    .mocked(useRoutineMembers)
    .mockReturnValue({ isLoading: false, members: [] });
  jest.mocked(useMutation).mockReturnValue({
    error: null,
    isFetching: false,
    mutate,
    status: "idle",
  } as never);
  const { result } = renderHook(() => useRoutineDetailViewModel());

  expect(result.current.errorKey).toBe("routines.detail.error");
  result.current.onBack();
  expect(router.replace).toHaveBeenCalledWith("/routines");
});

it("SHOULD run each mutation through its use case", async () => {
  setup();

  const fetches = jest.mocked(useMutation).mock.calls.map(([config]) => config);
  function byKey(name: string) {
    return fetches.find((config) => config.cacheKey[0] === name)?.fetch as (
      value: unknown,
    ) => Promise<unknown>;
  }
  const cases = useCases as unknown as Record<
    string,
    { execute: jest.Mock; uniqueName: string }
  >;

  await byKey("archive")("r-1");
  await byKey("reactivate")("r-1");
  await byKey("delete")("r-1");
  await byKey("move")({ familyId: "f-1", id: "r-1" });
  await byKey("reactivateTask")("t-1");

  expect(cases.archiveRoutineUseCase.execute).toHaveBeenCalledWith("r-1");
  expect(cases.reactivateRoutineUseCase.execute).toHaveBeenCalledWith("r-1");
  expect(cases.deleteRoutineUseCase.execute).toHaveBeenCalledWith("r-1");
  expect(cases.moveRoutineToFamilyUseCase.execute).toHaveBeenCalledWith({
    familyId: "f-1",
    id: "r-1",
  });
  expect(cases.reactivateRoutineTaskUseCase.execute).toHaveBeenCalledWith(
    "t-1",
  );
});

it("SHOULD do nothing WHEN the actions run before the routine loads", async () => {
  const { result } = setup(null);

  result.current.onArchive();
  result.current.onReactivate();
  result.current.onDeleteConfirm();
  result.current.onEdit();
  result.current.onNewTask();
  result.current.onTaskPress("t-1");
  act(() => result.current.onMoveRequest());
  act(() => result.current.onMoveConfirm());
  await result.current.onRetry();

  expect(mutate).not.toHaveBeenCalled();
  expect(modalNavigation.openModal).not.toHaveBeenCalled();
  expect(result.current.tasks).toEqual([]);
  expect(result.current.archivedTasks).toEqual([]);
  expect(result.current.taskTotal).toBe(0);
});

it("SHOULD clear the confirmation AND the error WHEN an action succeeds", () => {
  const { rerender, result } = setup(personal, {}, [...ownersFixture]);

  act(() => result.current.onMoveRequest());
  expect(result.current.confirm).toBe("move");

  jest.mocked(useMutation).mockReturnValue({
    error: null,
    isFetching: true,
    mutate,
    status: "success",
  } as never);
  rerender({});

  expect(result.current.confirm).toBeUndefined();
  expect(result.current.isMutating).toBe(true);
});

it("SHOULD show no family name WHEN the user has no family", () => {
  const { result } = setup(personal, {}, [ownersFixture[0]]);

  expect(result.current.moveFamilyName).toBe("");
});

it("SHOULD count the tasks with rotation AND give the rows the turn chip (spec 175)", () => {
  const rotating = taskFixture({
    assigneeIds: [],
    assignmentMode: "ROTATION",
    id: "t-3",
    rotation: {
      anchorDate: "2026-12-21",
      anchorPosition: 0,
      memberIds: ["u-1", "u-2"],
      unit: "WEEK",
    },
  });
  const { result } = setup({ ...detail, tasks: [taskFixture(), rotating] });

  expect(result.current.rotationCount).toBe(1);
  expect(result.current.tasks[1].assigneeMode).toBe("rotation");
  expect(result.current.tasks[0].turnChip).toBeNull();
});

it("SHOULD name the person of an alert: a member OR a former member (spec 179)", () => {
  setup();

  function alert(taskId: string, userId: string) {
    return {
      count: 3,
      dueDates: [],
      routineId: "r-1",
      taskId,
      taskName: taskId,
      userId,
    };
  }

  jest.mocked(useRoutineOverdue).mockReturnValue({
    data: { alerts: [alert("t-1", "u-2"), alert("t-2", "u-gone")] },
  } as never);

  const { result } = renderHook(() => useRoutineDetailViewModel());

  expect(Object.keys(result.current.alertLines)).toEqual(["t-1", "t-2"]);
});

it("SHOULD have no alert lines WHEN the overdue read is not there yet (spec 179)", () => {
  setup();
  jest.mocked(useRoutineOverdue).mockReturnValue({ data: undefined } as never);

  const { result } = renderHook(() => useRoutineDetailViewModel());

  expect(result.current.alertLines).toEqual({});
});

it("SHOULD open the notices modal of the routine AND expose its muted flag (spec 180)", () => {
  const { result } = setup();

  act(() => result.current.onNotices());

  expect(modalNavigation.openModal).toHaveBeenCalledWith("routines_notices", {
    routineId: "r-1",
  });
  expect(result.current.muted).toBe(false);
});

it("SHOULD open the history of a task as a screen (spec 182)", () => {
  const { result } = setup();

  result.current.onViewHistory("t-9");

  expect(router.push).toHaveBeenCalledWith("/routines/tasks/t-9/history");
});

describe("room filter (spec 185)", () => {
  const rooms = [
    { color: "#C2410C", id: "room-1", name: "Kitchen" },
    { color: "#0E7490", id: "room-2", name: "Bathroom" },
  ];
  const withRooms = {
    ...detail,
    tasks: [
      taskFixture({ roomId: "room-1" }),
      taskFixture({ id: "t-2", name: "Dishes", roomId: null }),
    ],
  };

  function setupRooms() {
    jest.mocked(useRoutineRooms).mockReturnValue({
      data: { items: rooms },
    } as never);

    return setup(withRooms);
  }

  it("SHOULD show no chips AND skip the rooms read WHEN no task has a room", () => {
    const { result } = setup();

    expect(result.current.roomChips).toEqual([]);
    expect(useRoutineRooms).toHaveBeenCalledWith(
      expect.objectContaining({ enabled: false }),
    );
  });

  it("SHOULD list all rooms, the rooms in use AND no room, with the room of each task", () => {
    const { result } = setupRooms();

    expect(result.current.roomChips.map((chip) => chip.id)).toEqual([
      "ALL",
      "room-1",
      "NONE",
    ]);
    expect(result.current.roomOf("room-1")).toEqual({
      dot: "#C2410C",
      name: "Kitchen",
    });
    expect(result.current.roomOf(null)).toBeUndefined();
  });

  it("SHOULD filter the tasks by room AND restore them with all rooms", () => {
    const { result } = setupRooms();

    act(() => result.current.onRoomFilterChange("room-1"));
    expect(result.current.tasks.map((task) => task.name)).toEqual([
      "Take out the trash",
    ]);

    act(() => result.current.onRoomFilterChange("NONE"));
    expect(result.current.tasks.map((task) => task.name)).toEqual(["Dishes"]);

    act(() => result.current.onRoomFilterChange("ALL"));
    expect(result.current.tasks).toHaveLength(2);
  });
});

describe("stock links of a move (spec 186 FR 24)", () => {
  const cleared = [
    { itemName: "Dog food", taskId: "t-1", taskName: "Feed the dog" },
    { itemName: "Leash", taskId: "t-1", taskName: "Feed the dog" },
  ];

  it("SHOULD keep the panel with the dropped links after the move AND the flash text", () => {
    const { rerender, result } = setup(personal, { status: "idle" });

    expect(result.current.stockCleared).toBeNull();

    act(() =>
      setRoutineFlash({
        count: 1,
        message: "routines.toast.stockCleared",
        stockCleared: cleared,
      }),
    );
    rerender({});

    expect(result.current.stockCleared).toEqual({
      lines: [
        {
          taskId: "t-1",
          text: "routines.move.stockCleared",
        },
      ],
      title: "routines.toast.stockCleared_one",
    });

    act(() => result.current.onFlashDismiss());
    rerender({});

    // The toast is gone, the panel stays until the screen closes.
    expect(result.current.flash).toBeNull();
    expect(result.current.stockCleared).not.toBeNull();
  });

  it("SHOULD flash the move answer WHEN the detail moved the routine itself", () => {
    const { rerender, result } = setup(personal, {
      data: { roomsCleared: 0, stockLinksCleared: cleared },
      status: "success",
    });

    rerender({});

    expect(result.current.flash).toEqual(
      expect.objectContaining({
        count: 1,
        message: "routines.toast.stockCleared",
      }),
    );
    act(() => result.current.onFlashDismiss());
  });

  it("SHOULD say the links are matched by name only WHEN a task takes items out of the stock", () => {
    expect(setup(detail).result.current.moveHasStockLinks).toBe(false);

    const linked = {
      ...detail,
      tasks: [taskFixture({ stockItems: [{} as never] })],
    };

    expect(setup(linked).result.current.moveHasStockLinks).toBe(true);
  });
});

describe("Expenses tab (spec 187)", () => {
  it("SHOULD open on the Tasks tab AND read no month WHEN the route has no tab", () => {
    const { result } = setup();

    expect(result.current.tab).toBe("tasks");
    expect(result.current.initialMonth).toBeUndefined();
  });

  it("SHOULD open on the Expenses tab at the month of the link WHEN the route says so, never writing the params back", () => {
    const { result } = setup();

    jest
      .mocked(useLocalSearchParams)
      .mockReturnValue({ id: "r-1", month: "2026-11", tab: "expenses" });
    const next = renderHook(() => useRoutineDetailViewModel());

    expect(next.result.current.tab).toBe("expenses");
    expect(next.result.current.initialMonth).toBe("2026-11");
    expect(result.current.tab).toBe("tasks");
  });

  it("SHOULD switch the tab locally AND ignore an unknown one", () => {
    const { result } = setup();

    act(() => result.current.onTabChange("expenses"));
    expect(result.current.tab).toBe("expenses");

    act(() => result.current.onTabChange("history"));
    expect(result.current.tab).toBe("tasks");
  });

  it("SHOULD hand the linked expense count to the delete confirmation AND open the link modal for the routine", () => {
    const { result } = setup({ ...detail, linkedExpenseCount: 3 });

    expect(result.current.linkedExpenseCount).toBe(3);

    act(() => result.current.onLinkExpenses());

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "routines_link_expenses",
      { routineId: "r-1" },
    );
  });

  it("SHOULD count none WHEN the API sends no count", () => {
    const { result } = setup({ ...detail, linkedExpenseCount: undefined });

    expect(result.current.linkedExpenseCount).toBe(0);
  });
});

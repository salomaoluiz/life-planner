import { act, renderHook } from "@tests";

import { useCases } from "@application/useCases";
import { RoutineRefused } from "@domain/entities/errors";
import { RoutineHome } from "@domain/entities/routine/RoutineHomeEntities";
import {
  invalidateFetcherData,
  updateCachedFetcherData,
} from "@infrastructure/fetcher";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";

import { homePending, routineHome } from "../models/mocks/routinesHome.fixture";
import useRoutineHomeMarks from "./useRoutineHomeMarks";

jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Routine/hooks/invalidateRoutines", () => ({
  __esModule: true,
  default: jest.fn(),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    addRoutineGoalEntryUseCase: { execute: jest.fn() },
    deleteLastRoutineGoalEntryUseCase: { execute: jest.fn() },
    deleteRoutineMarkUseCase: { execute: jest.fn() },
    setRoutineMarkUseCase: { execute: jest.fn() },
  },
}));

let cache: RoutineHome;
const setMark = jest.mocked(useCases.setRoutineMarkUseCase.execute);
const deleteMark = jest.mocked(useCases.deleteRoutineMarkUseCase.execute);
const rowA = homePending("a");

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
  cache = routineHome();
  jest.mocked(updateCachedFetcherData).mockImplementation(((
    _key: string[],
    update: (data: unknown, key: readonly unknown[]) => unknown,
  ) => {
    cache = update(cache, ["routines", "home", "x"]) as RoutineHome;
  }) as never);
  setMark.mockResolvedValue(undefined as never);
  deleteMark.mockResolvedValue(undefined as never);
});

afterEach(() => jest.useRealTimers());

describe("useRoutineHomeMarks", () => {
  it("SHOULD patch the card at once AND keep the row struck for 4 s", async () => {
    const { result } = renderHook(() => useRoutineHomeMarks());

    await act(async () => {
      await result.current.toggle(rowA);
    });

    expect(setMark).toHaveBeenCalledWith({
      dueDate: "2026-12-24",
      input: { status: "DONE" },
      taskId: "a",
    });
    expect(cache.summary.done).toBe(5);
    expect(cache.pending.map((row) => row.taskId)).toEqual(["b"]);
    expect(result.current.lingering).toEqual([rowA]);
    expect(result.current.toast?.message).toBe(
      'home.routines.doneToast {"task":"Task a"}',
    );
    expect(invalidateRoutines).toHaveBeenCalledTimes(1);

    act(() => jest.advanceTimersByTime(3999));

    expect(result.current.lingering).toHaveLength(1);

    act(() => jest.advanceTimersByTime(1));

    expect(result.current.lingering).toHaveLength(0);
  });

  it("SHOULD undo from the circle: DELETE, counts and row restored", async () => {
    const { result } = renderHook(() => useRoutineHomeMarks());

    await act(async () => {
      await result.current.toggle(rowA);
    });
    await act(async () => {
      await result.current.toggle(rowA);
    });

    expect(deleteMark).toHaveBeenCalledWith({
      dueDate: "2026-12-24",
      taskId: "a",
    });
    expect(cache.summary.done).toBe(4);
    expect(cache.pending.map((row) => row.taskId)).toEqual(["b", "a"]);
    expect(result.current.lingering).toEqual([]);
    expect(result.current.toast).toBeNull();
  });

  it("SHOULD undo from the toast", async () => {
    const { result } = renderHook(() => useRoutineHomeMarks());

    await act(async () => {
      await result.current.toggle(rowA);
    });
    await act(async () => {
      result.current.toast?.undo?.();
    });

    expect(deleteMark).toHaveBeenCalledTimes(1);
    expect(cache.summary.done).toBe(4);
  });

  it("SHOULD roll back, show the error toast AND refetch WHEN the write fails", async () => {
    setMark.mockRejectedValue(new RoutineRefused("ROUTINE_ARCHIVED"));
    const { result } = renderHook(() => useRoutineHomeMarks());

    await act(async () => {
      await result.current.toggle(rowA);
    });

    expect(cache.summary.done).toBe(4);
    expect(cache.pending.map((row) => row.taskId)).toEqual(["a", "b"]);
    expect(result.current.lingering).toEqual([]);
    expect(result.current.toast?.message).not.toBe(
      'home.routines.doneToast {"task":"Task a"}',
    );
    expect(invalidateFetcherData).toHaveBeenCalled();
    expect(invalidateRoutines).not.toHaveBeenCalled();
  });

  it("SHOULD keep two quick ticks on different rows", async () => {
    const { result } = renderHook(() => useRoutineHomeMarks());

    await act(async () => {
      await result.current.toggle(rowA);
      await result.current.toggle(homePending("b"));
    });

    expect(result.current.lingering.map((row) => row.taskId)).toEqual([
      "a",
      "b",
    ]);
    expect(cache.summary.done).toBe(6);
  });

  it("SHOULD clear the timers on unmount", async () => {
    const { result, unmount } = renderHook(() => useRoutineHomeMarks());

    await act(async () => {
      await result.current.toggle(rowA);
    });
    unmount();

    expect(jest.getTimerCount()).toBe(0);
  });

  it("SHOULD roll back the undo, show the error AND refetch WHEN the delete fails", async () => {
    deleteMark.mockRejectedValue(new RoutineRefused("ROUTINE_ARCHIVED"));
    const { result } = renderHook(() => useRoutineHomeMarks());

    await act(async () => {
      await result.current.toggle(rowA);
    });
    await act(async () => {
      await result.current.toggle(rowA);
    });

    expect(cache.summary.done).toBe(5);
    expect(cache.pending.map((row) => row.taskId)).toEqual(["b"]);
    expect(result.current.toast?.message).not.toBeUndefined();
    expect(invalidateFetcherData).toHaveBeenCalled();
  });

  it("SHOULD NOT roll back an older failure over a newer tap on the same row", async () => {
    let rejectMark!: (error: unknown) => void;

    setMark.mockImplementationOnce(
      () =>
        new Promise((_resolve, reject) => {
          rejectMark = reject;
        }) as never,
    );
    const { result } = renderHook(() => useRoutineHomeMarks());

    await act(async () => {
      void result.current.toggle(rowA);
    });
    await act(async () => {
      await result.current.toggle(rowA);
    });

    expect(cache.summary.done).toBe(4);

    await act(async () => {
      rejectMark(new RoutineRefused("ROUTINE_ARCHIVED"));
    });

    expect(cache.summary.done).toBe(4);
    expect(cache.pending.map((row) => row.taskId)).toEqual(["b", "a"]);
  });

  it("SHOULD NOT roll back an older undo failure over a newer mark", async () => {
    let rejectDelete!: (error: unknown) => void;

    deleteMark.mockImplementationOnce(
      () =>
        new Promise((_resolve, reject) => {
          rejectDelete = reject;
        }) as never,
    );
    const { result } = renderHook(() => useRoutineHomeMarks());

    await act(async () => {
      await result.current.toggle(rowA);
    });
    await act(async () => {
      void result.current.toggle(rowA);
    });
    await act(async () => {
      await result.current.toggle(rowA);
    });

    expect(cache.summary.done).toBe(5);

    await act(async () => {
      rejectDelete(new RoutineRefused("ROUTINE_ARCHIVED"));
    });

    expect(cache.summary.done).toBe(5);
  });

  it("SHOULD undo from the toast even after the row stopped lingering", async () => {
    const { result } = renderHook(() => useRoutineHomeMarks());

    await act(async () => {
      await result.current.toggle(rowA);
    });
    act(() => jest.advanceTimersByTime(4000));
    await act(async () => {
      result.current.toast?.undo?.();
    });

    expect(deleteMark).toHaveBeenCalledTimes(1);
    expect(cache.summary.done).toBe(4);
  });

  it("SHOULD hide the toast WHEN it is dismissed", async () => {
    const { result } = renderHook(() => useRoutineHomeMarks());

    await act(async () => {
      await result.current.toggle(rowA);
    });
    act(() => result.current.dismissToast());

    expect(result.current.toast).toBeNull();
  });
});

describe("goal rows (spec 191)", () => {
  const addEntry = jest.mocked(useCases.addRoutineGoalEntryUseCase.execute);
  const deleteLast = jest.mocked(
    useCases.deleteLastRoutineGoalEntryUseCase.execute,
  );

  function goalRow(total: number) {
    return homePending("w", {
      goal: { goal: 8, step: 1, total, unit: "GLASSES" },
      name: "Water",
    });
  }

  beforeEach(() => {
    addEntry.mockResolvedValue(undefined as never);
    deleteLast.mockResolvedValue(undefined as never);
    cache = routineHome({ pending: [goalRow(5)] });
  });

  it("SHOULD only move the bar WHEN the step stays below the goal", async () => {
    const { result } = renderHook(() => useRoutineHomeMarks());

    await act(async () => {
      await result.current.goalAdd(goalRow(5));
    });

    expect(addEntry).toHaveBeenCalledWith(
      expect.objectContaining({
        amount: 1,
        dueDate: "2026-12-24",
        taskId: "w",
      }),
    );
    expect(cache.pending[0].goal?.total).toBe(6);
    expect(result.current.lingering).toHaveLength(0);
  });

  it("SHOULD tick the row AND linger it for 4 s WHEN the step reaches the goal", async () => {
    cache = routineHome({ pending: [goalRow(7)] });
    const { result } = renderHook(() => useRoutineHomeMarks());

    await act(async () => {
      await result.current.goalAdd(goalRow(7));
    });

    expect(cache.pending).toHaveLength(0);
    expect(result.current.lingering).toHaveLength(1);
    expect(result.current.toast?.undo).toBeDefined();

    act(() => {
      jest.advanceTimersByTime(4000);
    });

    expect(result.current.lingering).toHaveLength(0);
  });

  it("SHOULD remove the last entry AND bring the row back on Undo", async () => {
    cache = routineHome({ pending: [] });
    const { result } = renderHook(() => useRoutineHomeMarks());

    await act(async () => {
      await result.current.goalUndo(goalRow(7));
    });

    expect(deleteLast).toHaveBeenCalledWith({
      dueDate: "2026-12-24",
      taskId: "w",
    });
    expect(cache.pending).toHaveLength(1);
  });

  it("SHOULD roll the card back AND say it was not logged WHEN the write fails", async () => {
    addEntry.mockRejectedValue(new Error("offline"));
    const { result } = renderHook(() => useRoutineHomeMarks());

    await act(async () => {
      await result.current.goalAdd(goalRow(5));
    });

    expect(cache.pending[0].goal?.total).toBe(5);
    expect(result.current.toast?.message).toBe("routines.goal.notLogged");
  });
});

import { act, renderHook } from "@testing-library/react-native";

import { modalNavigation } from "@tests/modalNavigation";

import { useCases } from "@application/useCases";
import { RoutineExpenseRowPaid } from "@domain/entities/errors";
import {
  RoutineDay,
  RoutineOccurrence,
} from "@domain/entities/routine/RoutineEntities";
import {
  buildOverdue,
  overdueItem,
} from "@domain/services/routine/routineOverdueFixtures";
import { updateCachedFetcherData } from "@infrastructure/fetcher";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import { setRoutineFlash } from "@screens/Routine/hooks/routineFlash";

import useOccurrenceMutations from "./useOccurrenceMutations";

jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Routine/hooks/invalidateRoutines");
jest.mock("@application/useCases", () => ({
  useCases: {
    deleteRoutineMarkUseCase: { execute: jest.fn() },
    setRoutineMarkUseCase: { execute: jest.fn() },
  },
}));

const clock = { minutes: 9 * 60, today: "2026-12-21" };

function occurrence(taskId: string, dueDate = "2026-12-21"): RoutineOccurrence {
  return {
    canRequest: false,
    dueDate,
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
      assigneeIds: ["u-1", "u-2"],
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
  };
}

// A fake cache with one day: the real helper walks it and applies the updater.
let cache: Map<string, RoutineDay>;

function day(): RoutineDay {
  return {
    date: "2026-12-21",
    items: [occurrence("a"), occurrence("b")],
    previous: [],
    previousTotal: 0,
    rooms: [],
    routines: {},
    summary: {
      done: 0,
      due: 2,
      incomingRequests: 0,
      maintenanceOverdue: 0,
      myOverdue: 0,
      skipped: 0,
    },
    today: "2026-12-21",
    upcoming: [],
    weekGoals: [],
  };
}

function setup() {
  return renderHook(() => useOccurrenceMutations({ clock, meId: "u-1" }));
}

beforeEach(() => {
  jest.clearAllMocks();
  cache = new Map([["day-key", day()]]);
  jest.mocked(updateCachedFetcherData).mockImplementation(((
    _key: string[],
    update: (data: RoutineDay, key: readonly unknown[]) => RoutineDay,
  ) => {
    // Only the day reads are in this cache; the overdue reads (spec 179) have their own test.
    if (_key[1] !== "overdue") {
      cache.forEach((value, key) => cache.set(key, update(value, [key])));
    }
  }) as never);
  jest
    .mocked(useCases.setRoutineMarkUseCase.execute)
    .mockResolvedValue({} as never);
  jest
    .mocked(useCases.deleteRoutineMarkUseCase.execute)
    .mockResolvedValue(undefined as never);
});

it("SHOULD patch the day AT ONCE, show the toast AND refresh after the write", async () => {
  const { result } = setup();

  await act(async () => result.current.markDone(occurrence("a")));

  expect(cache.get("day-key")?.items[0]).toMatchObject({
    mark: { doneById: "u-1", markedById: "u-1", status: "DONE" },
    state: "DONE",
  });
  expect(useCases.setRoutineMarkUseCase.execute).toHaveBeenCalledWith({
    dueDate: "2026-12-21",
    input: { status: "DONE" },
    taskId: "a",
  });
  expect(result.current.toast?.message).toContain("routines.today.toastDone");
  expect(invalidateRoutines).toHaveBeenCalled();
});

it("SHOULD patch the cached overdue reads too AND say marked as done today on the Overdue screen (spec 179)", async () => {
  const { result } = renderHook(() =>
    useOccurrenceMutations({ clock, doneToast: "overdue", meId: "u-1" }),
  );

  await act(async () => result.current.markDone(occurrence("a")));

  expect(updateCachedFetcherData).toHaveBeenCalledWith(
    ["routines", "overdue"],
    expect.any(Function),
  );
  expect(result.current.toast?.message).toContain("routines.overdue.doneToast");
});

it("SHOULD send the person WHEN it is marked by someone else", async () => {
  const { result } = setup();

  await act(async () => result.current.markDone(occurrence("a"), "u-2"));

  expect(useCases.setRoutineMarkUseCase.execute).toHaveBeenCalledWith(
    expect.objectContaining({ input: { doneById: "u-2", status: "DONE" } }),
  );
  expect(cache.get("day-key")?.items[0].mark?.doneById).toBe("u-2");
});

it("SHOULD undo from the toast with the original due date", async () => {
  const { result } = setup();

  await act(async () => result.current.markDone(occurrence("a", "2026-12-19")));
  await act(async () => result.current.toast?.undo?.());

  expect(useCases.deleteRoutineMarkUseCase.execute).toHaveBeenCalledWith({
    dueDate: "2026-12-19",
    taskId: "a",
  });
  expect(result.current.toast?.message).toContain("routines.today.toastUndone");
});

it("SHOULD undo a marked circle", async () => {
  const { result } = setup();

  await act(async () => result.current.undo(occurrence("a")));

  expect(useCases.deleteRoutineMarkUseCase.execute).toHaveBeenCalledWith({
    dueDate: "2026-12-21",
    taskId: "a",
  });
});

it("SHOULD roll back AND show the error toast WHEN the API refuses", async () => {
  jest
    .mocked(useCases.setRoutineMarkUseCase.execute)
    .mockRejectedValue(new Error("offline"));
  const { result } = setup();

  await act(async () => result.current.markDone(occurrence("a")));

  expect(cache.get("day-key")?.items[0]).toMatchObject({
    mark: null,
    state: "PENDING",
  });
  expect(result.current.toast?.message).toContain("routines.today.toastError");
  expect(result.current.toast?.undo).toBeUndefined();
  expect(invalidateRoutines).not.toHaveBeenCalled();
});

it("SHOULD NOT roll back an older failure over a newer tap of the same row", async () => {
  const control: { rejectFirst?: (error: Error) => void } = {};
  jest.mocked(useCases.setRoutineMarkUseCase.execute).mockImplementationOnce(
    async () =>
      new Promise((_, reject) => {
        control.rejectFirst = reject;
      }),
  );
  const { result } = setup();

  let first: Promise<void> = Promise.resolve();
  act(() => {
    first = result.current.markDone(occurrence("a"));
  });
  await act(async () => result.current.undo(occurrence("a")));
  await act(async () => {
    control.rejectFirst?.(new Error("late"));
    await first;
  });

  // The undo (newer) is what the screen keeps: pending, not rolled back to the first snapshot.
  expect(cache.get("day-key")?.items[0].mark).toBeNull();
});

it("SHOULD hide the toast", async () => {
  const { result } = setup();

  await act(async () => result.current.markDone(occurrence("a")));
  act(() => result.current.dismissToast());

  expect(result.current.toast).toBeNull();
});

it("SHOULD put the turn of the occurrence on the optimistic mark (spec 175)", async () => {
  const { result } = setup();

  await act(async () =>
    result.current.markDone({ ...occurrence("a"), turnUserId: "u-2" }),
  );

  expect(cache.get("day-key")?.items[0].mark?.turnUserId).toBe("u-2");
});

it("SHOULD take the item out of every cached overdue read AND put it back WHEN the write fails (spec 179)", async () => {
  let overdue = buildOverdue({
    counts: { byUser: {}, mine: 1, missed: 0, total: 1, unassigned: 0 },
    overdue: [overdueItem("a", "2026-12-21")],
  });

  jest.mocked(updateCachedFetcherData).mockImplementation(((
    key: string[],
    update: (data: unknown, queryKey: readonly unknown[]) => unknown,
  ) => {
    if (key[1] === "overdue") {
      overdue = update(overdue, key) as typeof overdue;
    }
  }) as never);
  jest
    .mocked(useCases.setRoutineMarkUseCase.execute)
    .mockRejectedValue(new Error("boom"));

  const { result } = renderHook(() =>
    useOccurrenceMutations({ clock, meId: "u-1" }),
  );

  await act(async () => result.current.markDone(occurrence("a")));

  expect(overdue.overdue.map((item) => item.taskId)).toEqual(["a"]);
});

it("SHOULD show the marked as done flash of the Mark done dialog for 4 s AND undo it by deleting that mark (spec 185 FR 22)", async () => {
  const { result } = setup();

  act(() =>
    setRoutineFlash({
      message: "routines.markDone.toastDone",
      name: "Filter",
      undo: { dueDate: "2026-12-21", taskId: "a" },
    }),
  );

  expect(result.current.toast).toMatchObject({
    durationMs: 4000,
    message: expect.stringContaining("routines.markDone.toastDone"),
  });

  await act(async () => result.current.toast?.undo?.());

  expect(useCases.deleteRoutineMarkUseCase.execute).toHaveBeenCalledWith({
    dueDate: "2026-12-21",
    taskId: "a",
  });
  expect(invalidateRoutines).toHaveBeenCalled();
});

describe("stock (spec 186)", () => {
  const link = {
    description: "Dog food",
    itemId: "item-1",
    quantity: 0.2,
    state: "OK" as const,
    stockQuantity: 1.2,
    timesLeft: 6,
    unit: "kilogram" as const,
  };

  it("SHOULD open the ask modal AND write nothing WHEN the task asks before taking out of the stock", async () => {
    const { result } = setup();

    await act(async () =>
      result.current.markDone({
        ...occurrence("a"),
        stockItems: [link],
        stockMode: "ASK",
      }),
    );

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "routines_mark_stock",
      { dueDate: "2026-12-21", routineId: "r-1", taskId: "a" },
    );
    expect(useCases.setRoutineMarkUseCase.execute).not.toHaveBeenCalled();
    expect(result.current.toast).toBeNull();
  });

  it("SHOULD mark at once WHEN the task is automatic, has no links OR is marked for someone else", async () => {
    const { result } = setup();

    await act(async () =>
      result.current.markDone({ ...occurrence("a"), stockItems: [link] }),
    );
    await act(async () =>
      result.current.markDone({ ...occurrence("b"), stockMode: "ASK" }),
    );
    await act(async () =>
      result.current.markDone(
        { ...occurrence("c"), stockItems: [link], stockMode: "ASK" },
        "u-2",
      ),
    );

    expect(modalNavigation.openModal).not.toHaveBeenCalled();
    expect(useCases.setRoutineMarkUseCase.execute).toHaveBeenCalledTimes(3);
  });

  it("SHOULD show what the ask modal took out for 6 s with a hint AND undo it by deleting the mark", async () => {
    const { result } = setup();

    act(() =>
      setRoutineFlash({
        consumption: [
          {
            consumed: 0.2,
            description: "Dog food",
            fromExpiredLot: false,
            itemId: "item-1",
            outOfStock: false,
            remaining: 1,
            requested: 0.2,
            unit: "kilogram",
          },
        ],
        message: "routines.markStock.toast",
        name: "Feed",
        undo: { dueDate: "2026-12-21", taskId: "a" },
      }),
    );

    expect(result.current.toast).toMatchObject({
      durationMs: 6000,
      hint: expect.stringContaining("routines.stock.toast.left"),
      message: expect.stringContaining("routines.stock.toast.took"),
    });

    await act(async () => result.current.toast?.undo?.());

    expect(useCases.deleteRoutineMarkUseCase.execute).toHaveBeenCalledWith({
      dueDate: "2026-12-21",
      taskId: "a",
    });
  });

  describe("the toast of a linked task (decision 10, FR 18)", () => {
    const consumed = {
      consumed: 0.2,
      description: "Dog food",
      fromExpiredLot: false,
      itemId: "item-1",
      outOfStock: false,
      remaining: 1,
      requested: 0.2,
      unit: "kilogram" as const,
    };
    const linked = { ...occurrence("a"), stockItems: [link] };

    it("SHOULD show no done toast at once, then say what was taken out for 6 s with the stock look AND undo with the restored text", async () => {
      jest
        .mocked(useCases.setRoutineMarkUseCase.execute)
        .mockResolvedValue({ consumption: [consumed] } as never);
      const { result } = setup();

      let pending: Promise<void> = Promise.resolve();

      act(() => {
        pending = result.current.markDone(linked);
      });

      expect(result.current.toast).toBeNull();

      await act(async () => pending);

      expect(result.current.toast).toMatchObject({
        durationMs: 6000,
        hint: expect.stringContaining("routines.stock.toast.left"),
        message: expect.stringContaining("routines.stock.toast.took"),
        stock: true,
      });

      await act(async () => result.current.toast?.undo?.());

      expect(useCases.deleteRoutineMarkUseCase.execute).toHaveBeenCalledWith({
        dueDate: "2026-12-21",
        taskId: "a",
      });
      expect(invalidateRoutines).toHaveBeenCalledWith({ stock: true });
      expect(result.current.toast).toMatchObject({
        message: expect.stringContaining("routines.stock.toast.restored"),
        stock: true,
      });
    });

    it("SHOULD say nothing was taken out WHEN every item was skipped", async () => {
      jest.mocked(useCases.setRoutineMarkUseCase.execute).mockResolvedValue({
        consumption: [{ ...consumed, consumed: 0, skipped: "PAUSED" }],
      } as never);
      const { result } = setup();

      await act(async () => result.current.markDone(linked));

      expect(result.current.toast?.message).toBe(
        "routines.stock.toast.nothing",
      );
    });

    it("SHOULD fall back to the usual toast WHEN the answer carries no consumption", async () => {
      jest
        .mocked(useCases.setRoutineMarkUseCase.execute)
        .mockResolvedValue({ consumption: [] } as never);
      const { result } = setup();

      await act(async () => result.current.markDone(linked));

      expect(result.current.toast?.message).toContain(
        "routines.today.toastDone",
      );
      expect(result.current.toast?.stock).toBeUndefined();
    });

    it("SHOULD roll back AND show the error toast WHEN the write fails", async () => {
      jest
        .mocked(useCases.setRoutineMarkUseCase.execute)
        .mockRejectedValue(new Error("x"));
      const { result } = setup();

      await act(async () => result.current.markDone(linked));

      expect(result.current.toast?.message).toBe("routines.today.toastError");
    });

    it("SHOULD keep the 5 s toast of a task without links exactly as it was", async () => {
      const { result } = setup();

      await act(async () => result.current.markDone(occurrence("a")));

      expect(result.current.toast).toMatchObject({
        message: expect.stringContaining("routines.today.toastDone"),
      });
      expect(result.current.toast?.stock).toBeUndefined();
    });
  });
});

describe("expense plan (spec 188)", () => {
  function planned(taskId: string): RoutineOccurrence {
    return {
      ...occurrence(taskId),
      expensePlan: { currency: "BRL", status: "ACTIVE", value: 35000 },
    };
  }

  it("SHOULD say the unpaid expense in the toast AND refresh the finance lists WHEN the mark created one", async () => {
    jest.mocked(useCases.setRoutineMarkUseCase.execute).mockResolvedValue({
      consumption: [],
      expense: {
        currency: "BRL",
        date: "2026-12-21",
        rowId: "row-1",
        value: 35000,
      },
    } as never);
    const { result } = setup();

    await act(async () => result.current.markDone(planned("a")));

    expect(result.current.toast?.message).toContain(
      "routines.expensePlan.toast",
    );
    expect(result.current.toast?.undo).toBeDefined();
    expect(invalidateRoutines).toHaveBeenCalledWith({
      finance: true,
      stock: true,
    });
  });

  it("SHOULD keep the usual toast WHEN the mark created no expense", async () => {
    jest
      .mocked(useCases.setRoutineMarkUseCase.execute)
      .mockResolvedValue({ consumption: [] } as never);
    const { result } = setup();

    await act(async () => result.current.markDone(planned("a")));

    expect(result.current.toast?.message).toContain("routines.today.toastDone");
  });

  it("SHOULD keep the mark AND open the paid expense dialog WHEN the undo answers EXPENSE_ROW_PAID", async () => {
    jest
      .mocked(useCases.deleteRoutineMarkUseCase.execute)
      .mockRejectedValue(new RoutineExpenseRowPaid("row-1"));
    const { result } = setup();

    await act(async () => result.current.undo(planned("a")));

    expect(result.current.toast).toMatchObject({ paidRowId: "row-1" });
    expect(result.current.toast?.message).toContain(
      "routines.expensePlan.undoPaid",
    );
  });
});

it("SHOULD show the points toast with the value the server stored, after the answer (spec 189)", async () => {
  jest
    .mocked(useCases.setRoutineMarkUseCase.execute)
    .mockResolvedValue({ consumption: [], points: 35 } as never);
  const { result } = setup();

  await act(async () =>
    result.current.markDone({ ...occurrence("a"), points: 20 }),
  );

  expect(result.current.toast?.message).toContain(
    "routines.points.toast.donePoints",
  );
  expect(result.current.toast?.message).toContain('"count":35');
  expect(result.current.toast?.undo).toBeDefined();
});

it("SHOULD fall back to the plain toast WHEN the answer stored no points (spec 189)", async () => {
  jest
    .mocked(useCases.setRoutineMarkUseCase.execute)
    .mockResolvedValue({ consumption: [] } as never);
  const { result } = setup();

  await act(async () =>
    result.current.markDone({ ...occurrence("a"), points: 20 }),
  );

  expect(result.current.toast?.message).toContain("routines.today.toastDone");
});

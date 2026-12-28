import { act, renderHook } from "@testing-library/react-native";

import {
  flashText,
  movedFlash,
  setRoutineFlash,
  useRoutineFlash,
} from "./routineFlash";

it("SHOULD hand a flash to a subscriber AND clear it on dismiss", () => {
  const { result } = renderHook(() => useRoutineFlash());

  expect(result.current.flash).toBeNull();

  act(() => setRoutineFlash({ count: 7, message: "routines.review.created" }));

  expect(result.current.flash).toEqual({
    count: 7,
    message: "routines.review.created",
  });

  act(() => result.current.dismiss());

  expect(result.current.flash).toBeNull();
});

it("SHOULD replace the first flash with a second one AND show it to a late reader", () => {
  act(() =>
    setRoutineFlash({ count: 1, message: "routines.addTemplate.done" }),
  );
  act(() =>
    setRoutineFlash({ count: 2, message: "routines.addTemplate.done" }),
  );

  const { result } = renderHook(() => useRoutineFlash());

  expect(result.current.flash?.count).toBe(2);

  act(() => result.current.dismiss());
});

it("SHOULD pick the plural form of a counted message AND leave a plain one alone", () => {
  function t(key: string, params?: Record<string, unknown>) {
    return params ? `${key} ${JSON.stringify(params)}` : key;
  }

  expect(
    flashText({ count: 1, message: "routines.review.created" }, t as never),
  ).toBe('routines.review.created_one {"count":1,"skipped":0}');
  expect(
    flashText(
      { count: 4, message: "routines.addTemplate.doneSkipped", skipped: 2 },
      t as never,
    ),
  ).toBe('routines.addTemplate.doneSkipped_other {"count":4,"skipped":2}');
  expect(flashText({ message: "routines.saveTemplate.done" }, t as never)).toBe(
    "routines.saveTemplate.done",
  );
});

it("SHOULD say '<task> marked as done' with the name AND carry the occurrence to undo (spec 185)", () => {
  const t = jest.fn(
    (key: string, params?: Record<string, unknown>) =>
      `${key} ${JSON.stringify(params)}`,
  );

  expect(
    flashText(
      {
        message: "routines.markDone.toastDone",
        name: "Filter",
        undo: { dueDate: "2026-12-24", taskId: "t-1" },
      },
      t as never,
    ),
  ).toBe('routines.markDone.toastDone {"name":"Filter"}');
});

describe("movedFlash (spec 185 FR 24, spec 186 FR 24)", () => {
  const cleared = [
    { itemName: "Dog food", taskId: "t-1", taskName: "Feed the dog" },
    { itemName: "Leash", taskId: "t-1", taskName: "Feed the dog" },
    { itemName: "Brush", taskId: "t-2", taskName: "Groom" },
  ];

  it("SHOULD say nothing WHEN no room and no stock link was lost", () => {
    expect(movedFlash({ roomsCleared: 0, stockLinksCleared: [] })).toBeNull();
  });

  it("SHOULD say the rooms lost AND keep the dropped links for the panel", () => {
    expect(movedFlash({ roomsCleared: 2, stockLinksCleared: cleared })).toEqual(
      {
        count: 2,
        message: "routines.toast.roomsCleared",
        stockCleared: cleared,
      },
    );
  });

  it("SHOULD say the tasks (not the links) that stopped using an item WHEN only links were dropped", () => {
    expect(movedFlash({ roomsCleared: 0, stockLinksCleared: cleared })).toEqual(
      {
        count: 2,
        message: "routines.toast.stockCleared",
        stockCleared: cleared,
      },
    );
  });

  it("SHOULD leave no stock list WHEN only rooms were lost", () => {
    expect(
      movedFlash({ roomsCleared: 1, stockLinksCleared: [] })?.stockCleared,
    ).toBeUndefined();
  });
});

it("SHOULD add the groups moved from another routine to the linked message (spec 187)", () => {
  function t(key: string, params?: Record<string, unknown>) {
    return params ? `${key} ${JSON.stringify(params)}` : key;
  }

  expect(
    flashText(
      { count: 2, message: "routines.expenses.flash.linked", moved: 1 },
      t as never,
    ),
  ).toBe(
    'routines.expenses.flash.linked_other {"count":2,"skipped":0} · routines.expenses.flash.moved_one {"count":1}',
  );
  expect(
    flashText({ message: "routines.expenses.flash.unlinked" }, t as never),
  ).toBe("routines.expenses.flash.unlinked");
});

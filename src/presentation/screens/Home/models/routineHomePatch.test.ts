import { homePending, routineHome } from "./mocks/routinesHome.fixture";
import { applyMarkToHome, applyUndoToHome } from "./routineHomePatch";

describe("routineHomePatch", () => {
  it("SHOULD take the ticked row out AND move the counters", () => {
    const home = routineHome();
    const next = applyMarkToHome(home, { dueDate: "2026-12-24", taskId: "a" });

    expect(next.pending.map((row) => row.taskId)).toEqual(["b"]);
    expect(next.pendingTotal).toBe(1);
    expect(next.summary.done).toBe(5);
  });

  it("SHOULD never take the pending total below zero", () => {
    const next = applyMarkToHome(routineHome({ pendingTotal: 0 }), {
      dueDate: "2026-12-24",
      taskId: "zzz",
    });

    expect(next.pendingTotal).toBe(0);
  });

  it("SHOULD put an undone row back once AND restore the counters", () => {
    const home = routineHome();
    const row = homePending("c");
    const next = applyUndoToHome(home, row);

    expect(next.pending.map((item) => item.taskId)).toEqual(["a", "b", "c"]);
    expect(next.pendingTotal).toBe(3);
    expect(next.summary.done).toBe(3);
    expect(applyUndoToHome(next, row).pending).toHaveLength(3);
    expect(
      applyUndoToHome(
        routineHome({ summary: { ...home.summary, done: 0 } }),
        row,
      ).summary.done,
    ).toBe(0);
  });
});

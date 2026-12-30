import { groupRoutineOverdue } from "./groupRoutineOverdue";
import {
  buildOverdue,
  OVERDUE_ANA,
  OVERDUE_ME,
  OVERDUE_SAM,
  overdueItem,
} from "./routineOverdueFixtures";

const clock = { minutes: 600, today: "2026-12-24" };

function group(
  overrides: Partial<Parameters<typeof groupRoutineOverdue>[0]> = {},
) {
  return groupRoutineOverdue({
    clock,
    filterRoutineIds: [],
    meId: OVERDUE_ME,
    overdue: buildOverdue(),
    person: "all",
    ...overrides,
  });
}

function sam(taskId: string, dueDate: string) {
  return overdueItem(taskId, dueDate, { ownerUserId: OVERDUE_SAM });
}

describe("groupRoutineOverdue", () => {
  it("SHOULD be empty for an empty read", () => {
    const result = group();

    expect(result.groups).toEqual([]);
    expect(result.missed).toEqual([]);
    expect(result.total).toBe(0);
    expect(result.chips.map((chip) => chip.key)).toEqual(["all", "mine"]);
  });

  it("SHOULD group viewer first, members in people order, no owner last, oldest first", () => {
    const result = group({
      overdue: buildOverdue({
        overdue: [
          overdueItem("none", "2026-12-20", { ownerUserId: null }),
          sam("sam-1", "2026-12-21"),
          overdueItem("me-2", "2026-12-22"),
          overdueItem("me-1", "2026-12-19"),
          overdueItem("ana-1", "2026-12-20", { ownerUserId: OVERDUE_ANA }),
        ],
      }),
    });

    expect(result.groups.map((entry) => entry.key)).toEqual([
      OVERDUE_ME,
      OVERDUE_ANA,
      OVERDUE_SAM,
      "unassigned",
    ]);
    expect(result.groups[0].items.map((item) => item.taskId)).toEqual([
      "me-1",
      "me-2",
    ]);
  });

  it("SHOULD put a personal routine in the viewer group", () => {
    const result = group({
      overdue: buildOverdue({
        overdue: [
          overdueItem("p", "2026-12-20", {
            ownerUserId: null,
            routineId: "routine-personal",
          }),
        ],
      }),
    });

    expect(result.groups[0].key).toBe(OVERDUE_ME);
  });

  it("SHOULD count the chips AND hide the empty ones except all and mine", () => {
    const result = group({
      overdue: buildOverdue({
        overdue: [overdueItem("a", "2026-12-20"), sam("b", "2026-12-21")],
      }),
    });

    expect(result.chips).toEqual([
      { count: 2, key: "all", kind: "all" },
      { count: 1, key: "mine", kind: "mine" },
      { count: 1, key: OVERDUE_SAM, kind: "person" },
    ]);
  });

  it("SHOULD filter by person AND fall back to all when the stored person has nothing", () => {
    const overdue = buildOverdue({
      overdue: [overdueItem("a", "2026-12-20"), sam("b", "2026-12-21")],
    });

    expect(
      group({ overdue, person: OVERDUE_SAM }).groups.map((entry) => entry.key),
    ).toEqual([OVERDUE_SAM]);
    expect(group({ overdue, person: OVERDUE_ANA }).person).toBe("all");
    expect(group({ overdue, person: OVERDUE_ANA }).groups).toHaveLength(2);
  });

  it("SHOULD filter by routine", () => {
    const overdue = buildOverdue({
      overdue: [
        overdueItem("a", "2026-12-20"),
        overdueItem("b", "2026-12-20", { routineId: "routine-personal" }),
      ],
    });

    expect(
      group({ filterRoutineIds: ["routine-personal"], overdue }).total,
    ).toBe(1);
  });

  it("SHOULD move an overdue item to missed WHEN its missed day arrived (the midnight flip)", () => {
    const overdue = buildOverdue({
      overdue: [overdueItem("a", "2026-12-22", { missedOn: "2026-12-24" })],
    });

    expect(group({ overdue }).missedCount).toBe(1);
    expect(group({ overdue }).total).toBe(0);
    expect(
      group({ clock: { minutes: 0, today: "2026-12-23" }, overdue }).total,
    ).toBe(1);
  });

  it("SHOULD drop a missed item that left the mark window", () => {
    const overdue = buildOverdue({
      missed: [
        overdueItem("old", "2026-12-16", { state: "MISSED" }),
        overdueItem("edge", "2026-12-17", { state: "MISSED" }),
      ],
    });

    expect(group({ overdue }).missed.map((entry) => entry.key)).toEqual([
      "edge",
    ]);
  });

  it("SHOULD never flip ONCE", () => {
    const overdue = buildOverdue({
      overdue: [
        overdueItem("once", "2026-01-01", {
          task: {
            ...overdueItem("once", "2026-01-01").task,
            frequencyKind: "ONCE",
          },
        }),
      ],
    });

    expect(group({ overdue }).total).toBe(1);
    expect(group({ overdue }).missedCount).toBe(0);
  });

  it("SHOULD group missed dates of the same task, newest first, with skip all only for several dates", () => {
    const overdue = buildOverdue({
      missed: [
        overdueItem("dishes", "2026-12-21", { state: "MISSED" }),
        overdueItem("dishes", "2026-12-22", { state: "MISSED" }),
        overdueItem("trash", "2026-12-23", { state: "MISSED" }),
      ],
    });
    const result = group({ overdue });

    expect(result.missed.map((entry) => [entry.key, entry.many])).toEqual([
      ["trash", false],
      ["dishes", true],
    ]);
    expect(result.missed[1].items.map((item) => item.dueDate)).toEqual([
      "2026-12-22",
      "2026-12-21",
    ]);
    expect(result.skipAll).toEqual({ dishes: ["2026-12-21", "2026-12-22"] });
  });

  it("SHOULD keep an owner that left the readable list, before the unassigned group", () => {
    const result = group({
      overdue: buildOverdue({
        overdue: [
          overdueItem("none", "2026-12-20", { ownerUserId: null }),
          overdueItem("gone-1", "2026-12-21", { ownerUserId: "user-gone" }),
        ],
      }),
    });

    expect(result.groups.map((entry) => entry.key)).toEqual([
      "user-gone",
      "unassigned",
    ]);
  });

  it("SHOULD append an owner that left the readable list at the end WHEN there is no unassigned group", () => {
    const result = group({
      overdue: buildOverdue({
        overdue: [
          overdueItem("me-1", "2026-12-20"),
          overdueItem("gone-1", "2026-12-21", { ownerUserId: "user-gone" }),
        ],
      }),
    });

    expect(result.groups.map((entry) => entry.key)).toEqual([
      OVERDUE_ME,
      "user-gone",
    ]);
  });

  it("SHOULD break same-day ties by routine name then task name, treating an unknown routine as empty", () => {
    const result = group({
      overdue: buildOverdue({
        overdue: [
          overdueItem("b-task", "2026-12-20", { name: "B" }),
          overdueItem("a-task", "2026-12-20", { name: "A" }),
          overdueItem("p-task", "2026-12-20", {
            name: "Z",
            routineId: "routine-personal",
          }),
          overdueItem("u-task", "2026-12-20", {
            name: "Z",
            routineId: "routine-unknown",
          }),
          overdueItem("v-task", "2026-12-20", {
            name: "Y",
            routineId: "routine-unknown",
          }),
        ],
      }),
    });

    expect(result.groups[0].items.map((item) => item.taskId)).toEqual([
      "v-task",
      "u-task",
      "a-task",
      "b-task",
      "p-task",
    ]);
  });

  it("SHOULD break same-day missed ties by routine name then task name", () => {
    const result = group({
      overdue: buildOverdue({
        missed: [
          overdueItem("b-task", "2026-12-22", { name: "B", state: "MISSED" }),
          overdueItem("a-task", "2026-12-22", { name: "A", state: "MISSED" }),
          overdueItem("p-task", "2026-12-22", {
            name: "Z",
            routineId: "routine-personal",
            state: "MISSED",
          }),
          overdueItem("u-task", "2026-12-22", {
            name: "Z",
            routineId: "routine-unknown",
            state: "MISSED",
          }),
          overdueItem("v-task", "2026-12-22", {
            name: "Y",
            routineId: "routine-unknown",
            state: "MISSED",
          }),
        ],
      }),
    });

    expect(result.missed.map((entry) => entry.key)).toEqual([
      "v-task",
      "u-task",
      "a-task",
      "b-task",
      "p-task",
    ]);
  });

  it("SHOULD filter by the chosen person AND by routine, and fall back to all for an unknown chip", () => {
    const overdue = buildOverdue({
      missed: [
        overdueItem("m-sam", "2026-12-22", {
          ownerUserId: OVERDUE_SAM,
          state: "MISSED",
        }),
      ],
      overdue: [sam("sam-1", "2026-12-21"), overdueItem("me-1", "2026-12-20")],
    });

    expect(group({ overdue, person: "mine" }).groups[0].items).toHaveLength(1);
    expect(group({ overdue, person: OVERDUE_SAM }).missedCount).toBe(1);
    expect(group({ overdue, person: "user-nobody" }).person).toBe("all");
    expect(
      group({ filterRoutineIds: ["routine-personal"], overdue }).total,
    ).toBe(0);
  });
});

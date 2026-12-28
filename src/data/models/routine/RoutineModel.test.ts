import RoutineModel from "./RoutineModel";

const summary = {
  archivedAt: null,
  assigneeIds: ["u-1", "u-2"],
  color: "#0E6B4F",
  description: "Chores",
  icon: "home",
  id: "r-1",
  name: "House",
  owner: { id: "f-1", name: "Family One", type: "FAMILY" },
  readOnly: false,
  taskCount: 6,
  taskPreview: ["A", "B", "C"],
};

describe("toSummary", () => {
  it("SHOULD map a routine summary", () => {
    expect(RoutineModel.toSummary(summary)).toEqual(summary);
  });

  it("SHOULD normalize the optional fields", () => {
    expect(
      RoutineModel.toSummary({ id: "r", owner: { id: "u", type: "USER" } }),
    ).toMatchObject({
      archivedAt: null,
      assigneeIds: [],
      description: null,
      owner: { id: "u", name: "", type: "USER" },
      readOnly: false,
      taskCount: 0,
      taskPreview: [],
    });
  });
});

describe("toPage", () => {
  it("SHOULD map the items, the cursor AND the counts", () => {
    expect(
      RoutineModel.toPage({
        counts: { active: 4, archived: 1 },
        items: [summary],
        nextCursor: "c",
      }),
    ).toEqual({
      counts: { active: 4, archived: 1 },
      items: [summary],
      nextCursor: "c",
    });
  });

  it("SHOULD default to an empty page", () => {
    expect(RoutineModel.toPage({})).toEqual({
      counts: { active: 0, archived: 0 },
      items: [],
      nextCursor: null,
    });
  });
});

describe("toDetail", () => {
  it("SHOULD map the routine, its tasks AND its archived tasks", () => {
    const detail = RoutineModel.toDetail({
      archivedTasks: [
        { archivedAt: "2026-11-10T00:00:00Z", id: "a", name: "Gutter" },
      ],
      item: summary,
      tasks: [
        { id: "t", name: "Dishes", routineId: "r-1", startDate: "2026-12-21" },
      ],
    });

    expect(detail.item).toEqual(summary);
    expect(detail.tasks).toHaveLength(1);
    expect(detail.archivedTasks[0].name).toBe("Gutter");
  });

  it("SHOULD read the mark counts of the routine AND of each task (spec 174)", () => {
    const detail = RoutineModel.toDetail({
      item: { ...summary, markCount: 12 },
      tasks: [
        {
          id: "t",
          markCount: 5,
          name: "Dishes",
          routineId: "r-1",
          startDate: "2026-12-21",
        },
      ],
    });

    expect(detail.markCount).toBe(12);
    expect(detail.tasks[0].markCount).toBe(5);
  });

  it("SHOULD default the mark counts to zero", () => {
    const detail = RoutineModel.toDetail({
      item: summary,
      tasks: [
        { id: "t", name: "Dishes", routineId: "r-1", startDate: "2026-12-21" },
      ],
    });

    expect(detail.markCount).toBe(0);
    expect(detail.muted).toBe(false);
    expect(detail.tasks[0].markCount).toBe(0);
  });

  it("SHOULD read the linked expense counts of the routine AND of each task (spec 187)", () => {
    const detail = RoutineModel.toDetail({
      item: { ...summary, linkedExpenseCount: 7 },
      tasks: [
        {
          id: "t",
          linkedExpenseCount: 3,
          name: "Dishes",
          routineId: "r-1",
          startDate: "2026-12-21",
        },
      ],
    });

    expect(detail.linkedExpenseCount).toBe(7);
    expect(detail.tasks[0].linkedExpenseCount).toBe(3);
  });

  it("SHOULD default the linked expense counts to zero (an older API)", () => {
    const detail = RoutineModel.toDetail({
      item: summary,
      tasks: [
        { id: "t", name: "Dishes", routineId: "r-1", startDate: "2026-12-21" },
      ],
    });

    expect(detail.linkedExpenseCount).toBe(0);
    expect(detail.tasks[0].linkedExpenseCount).toBe(0);
  });
});

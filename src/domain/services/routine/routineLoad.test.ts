import {
  LoadTask,
  routineBalance,
  routineLoadsForWeek,
  routineSuggestMoves,
  routineTaskWeekPoints,
  routineWeekPhase,
  routineWeekRangeOf,
} from "./routineLoad";
import { ROUTINE_LOAD_FIXTURES } from "./routineLoadFixtures";
import * as schedule from "./routineSchedule";

function fixture(name: string) {
  const found = ROUTINE_LOAD_FIXTURES.find((item) => item.name === name);

  if (!found) {
    throw new Error(`Unknown fixture ${name}`);
  }

  return found;
}

describe("routineLoad", () => {
  describe("shared fixtures", () => {
    it.each(ROUTINE_LOAD_FIXTURES.map((item) => [item.name]))(
      "SHOULD match the expected numbers of %s",
      (name) => {
        const { expected, input } = fixture(name);
        const { members, unassigned } = routineLoadsForWeek(input);
        const planned = input.memberIds.map((id) => members[id].planned);
        const result = routineBalance(planned);
        const suggestions = routineSuggestMoves({ ...input, loads: members });

        expect(
          Object.fromEntries(
            input.memberIds.map((id) => [id, members[id].planned]),
          ),
        ).toEqual(expected.planned);
        expect(unassigned.planned).toBe(expected.unassigned);
        expect(result.spread).toBe(expected.spread);
        expect(result.balanced).toBe(expected.balanced);
        expect(
          suggestions.map(({ spreadAfter, taskId, toUserId }) => ({
            spreadAfter,
            taskId,
            toUserId,
          })),
        ).toEqual(expected.suggestions);
      },
    );

    it("SHOULD give the artifact week the mean 11.33 AND the tolerance 2.27", () => {
      const { input } = fixture("ARTIFACT_WEEK");
      const { members } = routineLoadsForWeek(input);
      const result = routineBalance(
        input.memberIds.map((id) => members[id].planned),
      );

      expect(result.mean.toFixed(2)).toBe("11.33");
      expect(result.tolerance.toFixed(2)).toBe("2.27");
      expect(result.balanced).toBe(false);
    });
  });

  describe("routineLoadsForWeek", () => {
    it("SHOULD list a member without tasks with zero AND mark rotation turns as ROTATION", () => {
      const { members } = routineLoadsForWeek(fixture("EMPTY_MEMBER").input);
      const rotation = routineLoadsForWeek(fixture("ROTATION_OCCURRENCE").input)
        .members["user-a"];

      expect(members["user-b"]).toEqual({ planned: 0, tasks: [] });
      expect(rotation.tasks).toEqual([
        expect.objectContaining({
          occurrences: 3,
          points: 3,
          via: "ROTATION",
        }),
      ]);
    });

    it("SHOULD give a rotation TIMES_PER_WEEK task to the turn of each week", () => {
      const { input } = fixture("TIMES_PER_WEEK_ROTATION");
      const next = routineLoadsForWeek({
        ...input,
        week: routineWeekRangeOf("2026-12-28"),
      }).members;

      expect(next["user-a"].planned).toBe(0);
      expect(next["user-b"].planned).toBe(6);
    });

    it("SHOULD treat a task whose assignee left the family AND a two-assignee task as unassigned", () => {
      const { input } = fixture("EMPTY_MEMBER");
      const tasks: LoadTask[] = [
        { ...input.tasks[0], assigneeIds: ["user-gone"] },
        { ...input.tasks[1], assigneeIds: ["user-a", "user-b"] },
        { ...input.tasks[1], assigneeIds: [], id: "nobody" },
      ];
      const { members, unassigned } = routineLoadsForWeek({ ...input, tasks });

      expect(members["user-a"].planned).toBe(0);
      expect(unassigned.planned).toBe(9);
    });

    it("SHOULD treat a rotation task without a rotation as assignees", () => {
      const { input } = fixture("EMPTY_MEMBER");
      const tasks: LoadTask[] = [
        { ...input.tasks[0], assignmentMode: "ROTATION", rotation: null },
      ];

      expect(
        routineLoadsForWeek({ ...input, tasks }).members["user-a"].planned,
      ).toBe(3);
    });

    it("SHOULD skip a rotation share of someone who is not a member of the family", () => {
      const { input } = fixture("ROTATION_OCCURRENCE");
      const task = input.tasks[0];

      if (task.rotation === null) {
        throw new Error("Fixture without rotation");
      }

      const { members } = routineLoadsForWeek({
        ...input,
        memberIds: input.memberIds.filter((id) => id !== "user-a"),
        tasks: [task],
      });

      expect(members["user-a"]).toBeUndefined();
    });

    it("SHOULD count a TIMES_PER_WEEK task only while its window overlaps the week", () => {
      const { input } = fixture("TIMES_PER_WEEK_ROTATION");
      const [task] = input.tasks;
      function planned(overrides: Partial<LoadTask>) {
        return routineLoadsForWeek({
          ...input,
          tasks: [{ ...task, ...overrides }],
        }).members;
      }

      expect(planned({ startDate: "2027-01-04" })["user-a"].planned).toBe(0);
      expect(planned({ endDate: "2026-12-20" })["user-a"].planned).toBe(0);
      expect(planned({ startDate: "2026-12-23" })["user-a"].planned).toBe(6);
      expect(
        routineLoadsForWeek({
          ...input,
          tasks: [
            {
              ...task,
              assigneeIds: ["user-a"],
              assignmentMode: "ASSIGNEES",
              endDate: "2026-12-20",
              rotation: null,
            },
          ],
        }).members["user-a"].planned,
      ).toBe(0);
    });

    it("SHOULD ask the schedule for the due dates once per dated task", () => {
      const spy = jest.spyOn(schedule, "dueDatesBetween");
      const { input } = fixture("ARTIFACT_WEEK");

      routineLoadsForWeek(input);

      const dated = input.tasks.filter(
        (item) => item.frequency.kind !== "TIMES_PER_WEEK",
      );

      expect(spy.mock.calls).toHaveLength(dated.length);
      spy.mockRestore();
    });
  });

  describe("routineSuggestMoves", () => {
    it("SHOULD return nothing for a balanced week or a move that cannot lower the spread", () => {
      for (const name of ["ARCHIVED_EXCLUDED", "MID_WEEK_START"]) {
        const { input } = fixture(name);

        expect(
          routineSuggestMoves({
            ...input,
            loads: routineLoadsForWeek(input).members,
          }),
        ).toEqual([]);
      }
    });

    it("SHOULD never suggest a rotation task OR a two-assignee task", () => {
      const { input } = fixture("ARTIFACT_WEEK");
      const ids = routineSuggestMoves({
        ...input,
        limit: 20,
        loads: routineLoadsForWeek(input).members,
      }).map((item) => item.taskId);

      expect(ids).not.toContain("walk");
      expect(ids.some((id) => ["a", "b", "c"].includes(id))).toBe(false);
    });

    it("SHOULD treat a member without a load as zero", () => {
      const { input } = fixture("ARTIFACT_WEEK");
      const [first] = input.memberIds;
      const loads = routineLoadsForWeek(input).members;
      const ids = [...input.memberIds, "user-ghost"];

      expect(
        routineSuggestMoves({
          ...input,
          loads: { [first]: loads[first] },
          memberIds: ["user-ghost", first],
        }),
      ).toEqual(expect.any(Array));
      expect(
        routineSuggestMoves({
          ...input,
          loads: { ...loads, "user-ghost": undefined as never },
          memberIds: ids,
        }),
      ).toEqual(expect.any(Array));
      expect(
        routineSuggestMoves({ ...input, loads: {}, memberIds: ids }),
      ).toEqual([]);
    });

    it("SHOULD honour the limit", () => {
      const { input } = fixture("ARTIFACT_WEEK");
      const loads = routineLoadsForWeek(input).members;

      expect(routineSuggestMoves({ ...input, limit: 1, loads })).toHaveLength(
        1,
      );
      expect(routineSuggestMoves({ ...input, loads })).toHaveLength(3);
    });
  });

  describe("routineBalance", () => {
    it("SHOULD keep a tolerance of at least 2 AND call fewer than 2 members balanced", () => {
      expect(routineBalance([5, 5, 5])).toEqual({
        balanced: true,
        mean: 5,
        spread: 0,
        tolerance: 2,
      });
      expect(routineBalance([8]).balanced).toBe(true);
      expect(routineBalance([10, 0]).balanced).toBe(false);
      expect(routineBalance([]).mean).toBe(0);
    });

    it("SHOULD use 20% of the mean when it is above 2", () => {
      expect(routineBalance([20, 10]).tolerance).toBe(3);
      expect(routineBalance([20, 17]).balanced).toBe(true);
      expect(routineBalance([20, 16]).balanced).toBe(false);
    });
  });

  describe("routineWeekPhase / routineWeekRangeOf", () => {
    const week = routineWeekRangeOf("2026-12-21");

    it("SHOULD cover Monday to Sunday", () => {
      expect(week).toEqual({ from: "2026-12-21", to: "2026-12-27" });
    });

    it.each([
      ["2026-12-27", "CURRENT"],
      ["2026-12-21", "CURRENT"],
      ["2026-12-28", "PAST"],
      ["2026-12-20", "FUTURE"],
    ])("SHOULD say today %s is %s", (today, phase) => {
      expect(routineWeekPhase(week, today)).toBe(phase);
    });
  });

  describe("routineTaskWeekPoints", () => {
    const week = routineWeekRangeOf("2026-12-21");
    const base = { endDate: null, startDate: "2026-12-01", weight: 2 };

    it("SHOULD count 7 occurrences for a daily task", () => {
      const result = routineTaskWeekPoints({
        task: {
          ...base,
          frequency: { interval: 1, kind: "INTERVAL", unit: "DAY" },
        },
        week,
      });

      expect(result).toEqual({ occurrences: 7, points: 14 });
    });

    it("SHOULD count 3 for Monday, Wednesday and Friday", () => {
      const result = routineTaskWeekPoints({
        task: {
          ...base,
          frequency: {
            interval: 1,
            kind: "INTERVAL",
            unit: "WEEK",
            weekdays: [1, 3, 5],
          },
        },
        week,
      });

      expect(result.occurrences).toBe(3);
    });

    it("SHOULD count the target of a TIMES_PER_WEEK task", () => {
      const result = routineTaskWeekPoints({
        task: {
          ...base,
          frequency: { kind: "TIMES_PER_WEEK", timesPerWeek: 4 },
        },
        week,
      });

      expect(result).toEqual({ occurrences: 4, points: 8 });
    });

    it("SHOULD count nothing for a monthly task outside the week or a start after the week", () => {
      const monthly = routineTaskWeekPoints({
        task: {
          ...base,
          frequency: { interval: 1, kind: "INTERVAL", unit: "MONTH" },
          startDate: "2026-11-05",
        },
        week,
      });
      const late = routineTaskWeekPoints({
        task: {
          ...base,
          frequency: { interval: 1, kind: "INTERVAL", unit: "DAY" },
          startDate: "2027-01-05",
        },
        week,
      });

      expect(monthly.occurrences).toBe(0);
      expect(late.occurrences).toBe(0);
    });
  });
});

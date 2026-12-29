import { RoutineBalance } from "@domain/entities/routine/RoutineEntities";

import { balanceFixture, ME, PEDRO } from "../mocks/balance.fixtures";
import { toBalanceUI } from "./BalanceUIModel";

const t = ((key: string, params?: Record<string, unknown>) =>
  params ? `${key} ${JSON.stringify(params)}` : key) as never;

function build(overrides: Partial<RoutineBalance> = {}) {
  return toBalanceUI(balanceFixture(overrides), {
    languageTag: "en-US",
    meId: ME,
    t,
  });
}

it("SHOULD build the artifact week: three people, the viewer as You, the status AND three suggestions in order", () => {
  const ui = build();

  expect(ui.people.map((person) => person.name)).toEqual([
    "routines.today.you",
    "Marina",
    "Pedro",
  ]);
  expect(ui.people.map((person) => person.planned)).toEqual([21, 8, 5]);
  expect(ui.people[0].isMe).toBe(true);
  expect(ui.status?.kind).toBe("unbalanced");
  expect(ui.status?.text).toContain('"spread":16');
  expect(ui.status?.text).toContain('"tol":"2.3"');
  expect(ui.status?.text).toContain('"maxPts":21');
  expect(ui.status?.text).toContain('"minPts":5');
  expect(ui.suggestions.map((item) => item.taskId)).toEqual([
    "bathroom",
    "vacuum",
    "kitchen",
  ]);
  expect(ui.suggestions[0]).toMatchObject({ fromUserId: ME, toUserId: PEDRO });
  expect(ui.unassigned?.points).toBe(14);
  expect(ui.meanLabel).toBe("11.3");
});

it("SHOULD scale the bars to the largest planned load plus a tenth AND place the average there", () => {
  const ui = build();
  const scale = 21 * 1.1;

  expect(ui.people[0].plannedRatio).toBeCloseTo(21 / scale);
  expect(ui.people[2].plannedRatio).toBeCloseTo(5 / scale);
  expect(ui.meanRatio).toBeCloseTo(11.33 / scale);
});

it("SHOULD call a balanced week green with the nothing-to-suggest reason", () => {
  const ui = build({
    balance: { balanced: true, mean: 11, spread: 1, tolerance: 2.2 },
    suggestions: [],
  });

  expect(ui.status?.kind).toBe("balanced");
  expect(ui.emptyReason).toBe("balanced");
});

it("SHOULD say no move helps WHEN an unbalanced week has no suggestion", () => {
  expect(build({ suggestions: [] }).emptyReason).toBe("noMove");
});

it("SHOULD show only what was done on a past week, with no status text, planned bars or suggestions", () => {
  const ui = build({
    balance: null,
    suggestions: [],
    week: { from: "2026-12-14", phase: "PAST", to: "2026-12-20" },
  });

  expect(ui.showPlanned).toBe(false);
  expect(ui.showDone).toBe(true);
  expect(ui.status).toMatchObject({
    kind: "past",
    title: "routines.balance.pastWeek",
  });
  expect(ui.showSuggestions).toBe(false);
  expect(ui.empty).toBe(false);
  expect(ui.people[0].doneRatio).toBeCloseTo(1 / 1.1);
});

it("SHOULD show only what is planned on a future week, with suggestions", () => {
  const ui = build({
    week: { from: "2026-12-28", phase: "FUTURE", to: "2027-01-03" },
  });

  expect(ui.showPlanned).toBe(true);
  expect(ui.showDone).toBe(false);
  expect(ui.suggestions).toHaveLength(3);
});

it("SHOULD hide the suggestions of an archived family (read only)", () => {
  const ui = build({ readOnly: true, suggestions: [] });

  expect(ui.readOnly).toBe(true);
  expect(ui.showSuggestions).toBe(false);
  expect(ui.emptyReason).toBeNull();
});

it("SHOULD flag a family with no task this week as empty", () => {
  const ui = build({
    members: balanceFixture().members.map((member) => ({
      ...member,
      planned: 0,
      taskCount: 0,
      tasks: [],
    })),
    suggestions: [],
    unassigned: { planned: 0, tasks: [] },
  });

  expect(ui.empty).toBe(true);
  expect(ui.unassigned).toBeNull();
});

it("SHOULD list a member with zero load AND fall back to Member for a missing name", () => {
  const ui = build({
    members: [
      { done: 0, name: "", planned: 0, taskCount: 0, tasks: [], userId: "x" },
    ],
  });

  expect(ui.people[0]).toMatchObject({
    name: "routines.balance.member",
    planned: 0,
  });
  expect(ui.people[0].plannedRatio).toBe(0);
});

it("SHOULD describe a task of the person: how, weight label, times AND points", () => {
  const ui = build();

  expect(ui.people[2].tasks[0]).toMatchObject({
    how: "routines.balance.via.ROTATION",
    points: 5,
    times: "5×",
  });
  expect(ui.people[0].tasks[0].how).toBe("routines.balance.via.ASSIGNEE");
});

it("SHOULD name the people behind the no-owner tasks, or any member without assignees", () => {
  const ui = build({
    unassigned: {
      planned: 4,
      tasks: [
        {
          assigneeIds: [],
          name: "Water",
          occurrences: 2,
          points: 4,
          routineName: "House",
          taskId: "w",
          weight: 2,
        },
      ],
    },
  });

  expect(ui.unassigned?.tasks[0]).toContain("routines.tasks.form.load.any");
});

it("SHOULD give each suggestion the whole sentence as the Apply name", () => {
  expect(build().suggestions[0].a11y).toContain("Clean the bathroom");
});

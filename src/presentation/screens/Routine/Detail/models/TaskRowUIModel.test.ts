import { RoutineTask } from "@domain/entities/routine/RoutineEntities";
import { translations } from "@presentation/i18n/translations";

import { taskFixture } from "../../mocks/fixtures";
import TaskRowUIModel from "./TaskRowUIModel";

const members = new Map([
  ["u-1", { name: "Ana" }],
  ["u-2", { name: "Bia" }],
]);

function build(assigneeIds: string[], isFamily = true) {
  return new TaskRowUIModel(taskFixture({ assigneeIds }), {
    isFamily,
    languageTag: "en-US",
    members,
    t: ((key: string) =>
      key
        .split(".")
        .reduce<unknown>(
          (node, part) => (node as Record<string, unknown>)?.[part],
          translations["en-US"].translation,
        ) as string) as never,
  });
}

it("SHOULD join the frequency and the time", () => {
  expect(build(["u-1"]).summary).toBe("Mon, Wed, Fri · 20:00");
});

it("SHOULD read any member, one person AND several", () => {
  expect(build([]).assigneeMode).toBe("any");
  expect(build(["u-1"]).assigneeMode).toBe("one");
  expect(build(["u-1", "u-2"]).assigneeMode).toBe("several");
  expect(build(["u-1", "u-2"]).people.map((person) => person.name)).toEqual([
    "Ana",
    "Bia",
  ]);
});

it("SHOULD skip an assignee that is no longer a member", () => {
  expect(build(["u-1", "gone"]).people).toHaveLength(1);
});

it("SHOULD show no assignee at all on a personal routine", () => {
  const model = build(["u-1"], false);

  expect(model.assigneeMode).toBe("none");
  expect(model.people).toEqual([]);
});

describe("rotation (spec 175)", () => {
  const rotation = {
    anchorDate: "2026-12-21",
    anchorPosition: 0,
    memberIds: ["u-2", "gone", "u-1"],
    unit: "WEEK" as const,
  };
  const task = taskFixture({
    assigneeIds: [],
    assignmentMode: "ROTATION",
    rotation,
  });
  const t = ((key: string, params?: Record<string, unknown>) =>
    (
      key
        .split(".")
        .reduce<unknown>(
          (node, part) => (node as Record<string, unknown>)?.[part],
          translations["en-US"].translation,
        ) as string
    ).replace(/\{\{(\w+)\}\}/g, (_, name: string) =>
      String(params?.[name] ?? ""),
    )) as never;

  function rotationModel(isFamily = true, today?: string) {
    return new TaskRowUIModel(task, {
      isFamily,
      languageTag: "en-US",
      meId: "u-1",
      members,
      t,
      today,
    });
  }

  it("SHOULD add the rotation to the summary, list the members in order dropping the unknown ones AND read the mode", () => {
    const model = rotationModel(true, "2026-12-23");

    expect(model.summary).toBe("Mon, Wed, Fri · 20:00 · rotation each week");
    expect(model.rotationUnit).toBe("WEEK");
    expect(model.rotationPeople.map((person) => person.name)).toEqual([
      "Bia",
      "Ana",
    ]);
    expect(model.assigneeMode).toBe("rotation");
    expect(model.turnChip).toBe("This week: Bia");
  });

  it("SHOULD have no chip without today", () => {
    expect(rotationModel().turnChip).toBeNull();
  });

  it("SHOULD show no rotation on a personal routine", () => {
    const model = rotationModel(false, "2026-12-23");

    expect(model.rotationPeople).toEqual([]);
    expect(model.turnChip).toBeNull();
    expect(model.assigneeMode).toBe("none");
  });

  it("SHOULD keep a task without rotation as it was", () => {
    const model = build(["u-1"]);

    expect(model.rotationUnit).toBeNull();
    expect(model.turnChip).toBeNull();
    expect(model.rotationPeople).toEqual([]);
  });
});

describe("weight (spec 176)", () => {
  function weightOf(isFamily: boolean, weight: number) {
    return new TaskRowUIModel(taskFixture({ weight }), {
      isFamily,
      languageTag: "en-US",
      members,
      t: ((key: string, params?: { weight: number }) =>
        `${key}:${params?.weight}`) as never,
    }).weightText;
  }

  it("SHOULD say the weight of a family task", () => {
    expect(weightOf(true, 4)).toBe("routines.detail.weight:4");
  });

  it("SHOULD say nothing on a personal routine", () => {
    expect(weightOf(false, 4)).toBeNull();
  });

  it("SHOULD word the weight in both languages", () => {
    expect(translations["en-US"].translation.routines.detail.weight).toBe(
      "weight {{weight}}",
    );
    expect(translations["pt-BR"].translation.routines.detail.weight).toBe(
      "peso {{weight}}",
    );
  });
});

describe("history chips (spec 182 FR 25)", () => {
  function chipsOf(history: RoutineTask["history"]) {
    const model = new TaskRowUIModel(taskFixture({ history }), {
      isFamily: true,
      languageTag: "en-US",
      members,
      t: ((key: string, params?: Record<string, unknown>) =>
        params ? `${key}:${JSON.stringify(params)}` : key) as never,
    });

    return { rate: model.rateChip, streak: model.streakChip };
  }

  it("SHOULD show the streak from 2 AND the good rate for 4 times in a row at 92%", () => {
    const chips = chipsOf({ rate30: 92, streak: 4, streakCapped: false });

    expect(chips.streak).toEqual({
      a11y: 'routines.detail.task.streakLabel:{"count":4}',
      label: "4",
    });
    expect(chips.rate).toEqual({
      a11y: 'routines.detail.task.rateLabel:{"rate":"92%"}',
      label: "92%",
      tone: "income",
    });
  });

  it("SHOULD show no streak chip for a streak of 1 AND the warning tone below 80%", () => {
    const chips = chipsOf({ rate30: 67, streak: 1, streakCapped: false });

    expect(chips.streak).toBeNull();
    expect(chips.rate?.tone).toBe("warning");
    expect(
      chipsOf({ rate30: 80, streak: 0, streakCapped: false }).rate?.tone,
    ).toBe("income");
  });

  it("SHOULD show a neutral dash WHEN there is no closed time AND 12 months+ WHEN capped", () => {
    expect(
      chipsOf({ rate30: null, streak: 0, streakCapped: false }).rate,
    ).toEqual({
      a11y: "routines.detail.task.rateNone",
      label: "—",
      tone: "neutral",
    });
    expect(
      chipsOf({ rate30: 100, streak: 365, streakCapped: true }).streak?.label,
    ).toBe("routines.detail.task.streakCapped");
  });

  it("SHOULD show neither chip for a ONCE task", () => {
    expect(chipsOf(null)).toEqual({ rate: null, streak: null });
  });
});

import { RoutineTask } from "@domain/entities/routine/RoutineEntities";
import { translations } from "@presentation/i18n/translations";

import { taskFixture } from "../../mocks/fixtures";
import { rotationChip } from "./rotationChip";

const members = new Map([
  ["u-1", { name: "Ana" }],
  ["u-2", { name: "Marina" }],
  ["u-3", { name: "Pedro" }],
]);

function chip(
  task: RoutineTask,
  today: string,
  options: { locale?: "en-US" | "pt-BR"; meId?: string } = {},
) {
  const locale = options.locale ?? "en-US";

  return rotationChip({
    languageTag: locale,
    meId: options.meId ?? "u-1",
    members,
    t: translate(locale),
    task,
    today,
  });
}

function rotating(unit: "MONTH" | "OCCURRENCE" | "WEEK", overrides = {}) {
  return taskFixture({
    assigneeIds: [],
    assignmentMode: "ROTATION",
    rotation: {
      anchorDate: "2026-12-21",
      anchorPosition: 1,
      memberIds: ["u-1", "u-2", "u-3"],
      unit,
    },
    startDate: "2026-12-14",
    ...overrides,
  });
}

function translate(locale: "en-US" | "pt-BR") {
  return ((key: string, params?: Record<string, unknown>) => {
    const text = key
      .split(".")
      .reduce<unknown>(
        (node, part) => (node as Record<string, unknown>)?.[part],
        translations[locale].translation,
      ) as string;

    return text.replace(/\{\{(\w+)\}\}/g, (_, name: string) =>
      String(params?.[name] ?? ""),
    );
  }) as never;
}

describe("OCCURRENCE", () => {
  it("SHOULD read today and the next due day WHEN due today (Wed 23: Pedro, Fri 25: Ana)", () => {
    expect(chip(rotating("OCCURRENCE"), "2026-12-23", { meId: "u-9" })).toBe(
      "Today: Pedro · Fri 25: Ana",
    );
  });

  it("SHOULD say 'You' for the viewer", () => {
    expect(chip(rotating("OCCURRENCE"), "2026-12-21")).toBe(
      "Today: Marina · Wed 23: Pedro",
    );
    expect(chip(rotating("OCCURRENCE"), "2026-12-25")).toBe(
      "Today: You · Mon 28: Marina",
    );
  });

  it("SHOULD read the next due day WHEN not due today", () => {
    expect(chip(rotating("OCCURRENCE"), "2026-12-22")).toBe(
      "Next: Wed 23, Pedro",
    );
  });

  it("SHOULD read only today WHEN nothing is due after it", () => {
    expect(
      chip(rotating("OCCURRENCE", { endDate: "2026-12-23" }), "2026-12-23"),
    ).toBe("Today: Pedro");
  });

  it("SHOULD be null for an ended task", () => {
    expect(
      chip(rotating("OCCURRENCE", { endDate: "2026-12-23" }), "2026-12-24"),
    ).toBeNull();
  });

  it("SHOULD be null WHEN the person of the turn left the family", () => {
    expect(
      chip(rotating("OCCURRENCE"), "2026-12-23", { meId: "u-9" }),
    ).not.toBeNull();
    const gone = rotating("OCCURRENCE");

    expect(
      rotationChip({
        languageTag: "en-US",
        meId: "u-1",
        members: new Map([["u-1", { name: "Ana" }]]),
        t: translate("en-US"),
        task: gone,
        today: "2026-12-23",
      }),
    ).toBeNull();
  });

  it("SHOULD read in Portuguese", () => {
    expect(
      chip(rotating("OCCURRENCE"), "2026-12-23", {
        locale: "pt-BR",
        meId: "u-9",
      }),
    ).toBe("Hoje: Pedro · Sex 25: Ana");
    expect(
      chip(rotating("OCCURRENCE"), "2026-12-22", { locale: "pt-BR" }),
    ).toBe("Próxima: Qua 23, Pedro");
  });
});

describe("WEEK and MONTH", () => {
  it("SHOULD read this week's person (the whole Monday-Sunday week)", () => {
    expect(chip(rotating("WEEK"), "2026-12-23")).toBe("This week: Marina");
    expect(chip(rotating("WEEK"), "2026-12-27")).toBe("This week: Marina");
    expect(chip(rotating("WEEK"), "2026-12-28")).toBe("This week: Pedro");
  });

  it("SHOULD read the month with its localized name", () => {
    expect(chip(rotating("MONTH"), "2026-12-23")).toBe("December: Marina");
    expect(chip(rotating("MONTH"), "2026-12-23", { locale: "pt-BR" })).toBe(
      "Dezembro: Marina",
    );
  });

  it("SHOULD read a weekly goal as this week's person", () => {
    const weekly = rotating("WEEK", {
      frequency: { kind: "TIMES_PER_WEEK", timesPerWeek: 3 },
    });

    expect(chip(weekly, "2026-12-23")).toBe("This week: Marina");
  });

  it("SHOULD read the next due day WHEN this week holds none (every 2 weeks)", () => {
    const biweekly = rotating("WEEK", {
      frequency: {
        interval: 2,
        kind: "INTERVAL",
        unit: "WEEK",
        weekdays: [1],
      },
    });

    expect(chip(biweekly, "2026-12-23")).toBe("Next: Mon 28, Marina");
  });
});

describe("WEEK without a turn to show", () => {
  it("SHOULD be null for an ended task", () => {
    expect(
      chip(rotating("WEEK", { endDate: "2026-12-23" }), "2026-12-24"),
    ).toBeNull();
  });

  it("SHOULD be null WHEN nothing is due any more", () => {
    expect(
      chip(rotating("WEEK", { frequency: { kind: "ONCE" } }), "2026-12-23"),
    ).toBeNull();
  });
});

it("SHOULD be null for an ASSIGNEES task", () => {
  expect(chip(taskFixture(), "2026-12-23")).toBeNull();
});

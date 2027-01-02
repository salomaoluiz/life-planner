import { goalPct, goalRowUI, GoalRowUIInput } from "./GoalUIModel";

function input(overrides: Partial<GoalRowUIInput> = {}): GoalRowUIInput {
  return {
    dueDate: "2026-12-24",
    goal: { goal: 8, step: 1, total: 5, unit: "GLASSES" },
    languageTag: "pt-BR",
    routineName: "Saude",
    skipped: false,
    t: t as never,
    today: "2026-12-24",
    ...overrides,
  };
}

function t(key: string, params?: Record<string, unknown>) {
  return params ? `${key} ${JSON.stringify(params)}` : key;
}

describe("goalPct", () => {
  it("SHOULD round AND cap at 100", () => {
    expect(goalPct(5, 8)).toBe(63);
    expect(goalPct(10, 8)).toBe(100);
    expect(goalPct(1, 0)).toBe(0);
  });
});

describe("goalRowUI", () => {
  it("SHOULD read the progress in text AND the bar tone WHEN below the goal", () => {
    const ui = goalRowUI(input());

    expect(ui.progress).toContain("routines.goal.progress");
    expect(ui.progress).toContain('"total":"5"');
    expect(ui).toMatchObject({
      done: false,
      partial: false,
      pct: 63,
      stepLabel: "+1",
      tone: "accent",
    });
  });

  it("SHOULD add the done word AND the done tone at the goal", () => {
    const ui = goalRowUI(
      input({ goal: { goal: 8, step: 1, total: 8, unit: "GLASSES" } }),
    );

    expect(ui.progress.endsWith("routines.goal.done")).toBe(true);
    expect(ui.tone).toBe("income");
    expect(ui.pct).toBe(100);
  });

  it("SHOULD say Partial on a past day with entries below the goal", () => {
    const ui = goalRowUI(input({ dueDate: "2026-12-23" }));

    expect(ui.partial).toBe(true);
    expect(ui.progress).toContain("routines.goal.partial");
    expect(ui.tone).toBe("warning");
  });

  it("SHOULD NOT say Partial on a skipped day OR a past day without entries", () => {
    expect(
      goalRowUI(input({ dueDate: "2026-12-23", skipped: true })).partial,
    ).toBe(false);
    expect(
      goalRowUI(
        input({
          dueDate: "2026-12-23",
          goal: { goal: 8, step: 1, total: 0, unit: "GLASSES" },
        }),
      ).partial,
    ).toBe(false);
  });

  it("SHOULD show the last entry time, or that nothing was logged", () => {
    expect(goalRowUI(input({ lastAtTime: "13:05" })).meta).toContain(
      "routines.goal.lastAt",
    );
    expect(
      goalRowUI(
        input({ goal: { goal: 8, step: 1, total: 0, unit: "GLASSES" } }),
      ),
    ).toMatchObject({ hasEntries: false });
    expect(
      goalRowUI(
        input({ goal: { goal: 8, step: 1, total: 0, unit: "GLASSES" } }),
      ).meta,
    ).toContain("routines.goal.noEntries");
  });

  it("SHOULD format a decimal step with the locale AND build the chips", () => {
    const ui = goalRowUI(
      input({ goal: { goal: 3, step: 0.5, total: 0, unit: "KM" } }),
    );

    expect(ui.stepLabel).toBe("+0,5");
    expect(ui.chips).toEqual([0.5, 1, 1.5, 2.5]);
  });
});

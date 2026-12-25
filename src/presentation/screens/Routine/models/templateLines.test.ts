import { TemplateTask } from "@domain/entities/routine/RoutineTemplateEntities";
import { TranslationKeys } from "@presentation/i18n/types";

import { taskPreviewText, templateTaskLines } from "./templateLines";

function t(key: TranslationKeys, params?: Record<string, unknown>) {
  return params ? `${key}:${JSON.stringify(params)}` : key;
}
const ctx = { languageTag: "en-US", t };

const feed: TemplateTask = {
  frequency: { interval: 1, kind: "INTERVAL", unit: "DAY" },
  maintenance: null,
  name: "Feed (morning)",
  notes: null,
  room: null,
  scheduleMode: "CALENDAR" as const,
  time: { kind: "PERIOD", period: "MORNING" },
  weight: 1,
};

it("SHOULD describe each task with the 173 summary line", () => {
  const lines = templateTaskLines([feed], ctx, "2026-12-24");

  expect(lines).toHaveLength(1);
  expect(lines[0].name).toBe("Feed (morning)");
  expect(lines[0].summary).toContain("routines.time.morning");
});

it("SHOULD list the first three names and how many are left", () => {
  expect(taskPreviewText(["A", "B", "C", "D"], 8, t)).toBe(
    'A, B, C routines.templates.andMore:{"count":5}',
  );
  expect(taskPreviewText(["A", "B"], 2, t)).toBe("A, B");
});

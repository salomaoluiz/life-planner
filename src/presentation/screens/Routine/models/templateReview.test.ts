import { TemplateTask } from "@domain/entities/routine/RoutineTemplateEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { formFromFrequencyTime } from "@screens/Routine/Modals/TaskFormModal/models/taskFormMapping";

import {
  canCreate,
  nameKey,
  reviewErrors,
  reviewPayload,
  reviewTasks,
  tickedCount,
} from "./templateReview";

const day = { interval: 1, kind: "INTERVAL", unit: "DAY" } as const;
const tasks: TemplateTask[] = Array.from({ length: 8 }, (_, index) => ({
  frequency: day,
  maintenance: null,
  name: index === 2 ? "Walk (morning)" : `Task ${index}`,
  notes: null,
  room: null,
  scheduleMode: "CALENDAR" as const,
  time: { kind: "PERIOD", period: "MORNING" },
  weight: 2,
}));

it("SHOULD start with every row ticked, in the template order", () => {
  const rows = reviewTasks(tasks);

  expect(rows).toHaveLength(8);
  expect(tickedCount(rows)).toBe(8);
  expect(rows.map((row) => row.id)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
});

it("SHOULD leave an unticked row out of the payload", () => {
  const rows = reviewTasks(tasks);
  rows[6] = { ...rows[6], on: false };

  const payload = reviewPayload(rows, OwnerType.FAMILY);

  expect(payload).toHaveLength(7);
  expect(payload.map((task) => task.name)).not.toContain("Task 6");
});

it("SHOULD send the weight only for a family owner", () => {
  const rows = reviewTasks(tasks);

  expect(reviewPayload(rows, OwnerType.FAMILY)[0]).toHaveProperty("weight", 2);
  expect(reviewPayload(rows, OwnerType.USER)[0]).not.toHaveProperty("weight");
});

it("SHOULD send an adjusted time as the 173 task time", () => {
  const rows = reviewTasks(tasks);
  rows[2] = {
    ...rows[2],
    adjusted: {
      ...formFromFrequencyTime(day, rows[2].task.time, "2026-12-24"),
      timeChoice: "exact",
      timeText: "07:00",
    },
  };

  expect(reviewPayload(rows, OwnerType.FAMILY)[2].time).toEqual({
    kind: "EXACT",
    time: "07:00",
  });
});

it("SHOULD flag a ticked row whose adjusted frequency has no weekday", () => {
  const rows = reviewTasks(tasks);
  const weekly = formFromFrequencyTime(
    { interval: 1, kind: "INTERVAL", unit: "WEEK", weekdays: [1] },
    { kind: "ANY" },
    "2026-12-24",
  );
  rows[1] = { ...rows[1], adjusted: { ...weekly, weekdays: [] } };

  expect(reviewErrors(rows)).toEqual([1]);

  rows[1] = { ...rows[1], on: false };

  expect(reviewErrors(rows)).toEqual([]);
});

it("SHOULD NOT allow the create with no name, no ticked row or an invalid row", () => {
  const rows = reviewTasks(tasks);

  expect(canCreate(rows, "Dog")).toBe(true);
  expect(canCreate(rows, "  ")).toBe(false);
  expect(
    canCreate(
      rows.map((row) => ({ ...row, on: false })),
      "Dog",
    ),
  ).toBe(false);
});

describe("nameKey", () => {
  it("SHOULD ignore case, accents AND the edges", () => {
    expect(nameKey("  Limpar o Pó ")).toBe("limpar o po");
    expect(nameKey("DUST")).toBe(nameKey("dust "));
    expect(nameKey("Limpar os banheiros")).not.toBe(
      nameKey("limpar os baneiros"),
    );
  });
});

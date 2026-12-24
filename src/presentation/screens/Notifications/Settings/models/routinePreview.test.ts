import { RoutineNoticesToday } from "@domain/entities/routine/RoutineEntities";

import { isRoutineTypeNew, previewRows } from "./routinePreview";

const items: RoutineNoticesToday["items"] = [
  {
    count: 1,
    kind: "SUMMARY",
    time: "08:00",
    title: "Summary",
    type: "ROUTINE_DAY",
  },
  {
    count: 3,
    kind: "REMINDER",
    time: "19:00",
    title: "3 tasks now",
    type: "ROUTINE_REMINDER",
  },
  {
    count: 1,
    kind: "REMINDER",
    time: "20:00",
    title: "Trash",
    type: "ROUTINE_REMINDER",
  },
  {
    count: 1,
    kind: "LATE",
    time: "21:00",
    title: "Trash is overdue",
    type: "ROUTINE_ALERT",
  },
];

describe("previewRows", () => {
  it("SHOULD keep every row AND mark a grouped reminder", () => {
    expect(previewRows(items, {}).map((row) => row.kind)).toEqual([
      "SUMMARY",
      "REMINDER_GROUP",
      "REMINDER",
      "LATE",
    ]);
  });

  it("SHOULD hide the reminders WHEN the reminder type is off AND keep the overdue row", () => {
    expect(
      previewRows(items, { ROUTINE_REMINDER: false }).map((row) => row.time),
    ).toEqual(["08:00", "21:00"]);
  });

  it("SHOULD return nothing WHEN the three types are off", () => {
    expect(
      previewRows(items, {
        ROUTINE_ALERT: false,
        ROUTINE_DAY: false,
        ROUTINE_REMINDER: false,
      }),
    ).toEqual([]);
  });
});

describe("isRoutineTypeNew", () => {
  it("SHOULD flag the three new types until the constant day AND never the swaps", () => {
    expect(isRoutineTypeNew("ROUTINE_REMINDER", "2027-01-25")).toBe(true);
    expect(isRoutineTypeNew("ROUTINE_REMINDER", "2027-01-26")).toBe(false);
    expect(isRoutineTypeNew("ROUTINE_SWAP", "2026-12-26")).toBe(false);
  });
});

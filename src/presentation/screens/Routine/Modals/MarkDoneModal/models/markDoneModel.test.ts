import { taskFixture } from "../../../mocks/fixtures";
import {
  canEditDoneOn,
  doneOnRange,
  isDoneOnValid,
  isNoteValid,
  nextTime,
  toMarkInput,
} from "./markDoneModel";

const floating = taskFixture({
  frequency: { interval: 3, kind: "INTERVAL", unit: "MONTH" },
  scheduleMode: "FROM_LAST_DONE",
});

it("SHOULD edit the day only for a task that counts from the last time done", () => {
  expect(canEditDoneOn(floating)).toBe(true);
  expect(canEditDoneOn(taskFixture())).toBe(false);
  expect(canEditDoneOn(undefined)).toBe(false);
});

it("SHOULD allow the last 7 days up to today", () => {
  expect(doneOnRange("2026-12-24")).toEqual({
    max: "2026-12-24",
    min: "2026-12-17",
  });
  expect(isDoneOnValid("2026-12-17", "2026-12-24")).toBe(true);
  expect(isDoneOnValid("2026-12-24", "2026-12-24")).toBe(true);
  expect(isDoneOnValid("2026-12-16", "2026-12-24")).toBe(false);
  expect(isDoneOnValid("2026-12-25", "2026-12-24")).toBe(false);
});

it("SHOULD accept a note of up to 200 characters", () => {
  expect(isNoteValid("a".repeat(200))).toBe(true);
  expect(isNoteValid("a".repeat(201))).toBe(false);
  expect(isNoteValid("")).toBe(true);
});

it("SHOULD open the next time one interval after the day it is done (AC: 24 Dec + 3 months = 24 Mar)", () => {
  expect(nextTime(floating, "2026-12-24", "2026-11-12")).toBe("2027-03-24");
  expect(nextTime(floating, "2026-12-20", "2026-11-12")).toBe("2027-03-20");
});

it("SHOULD keep the calendar for a calendar task: the first due day after the one being marked", () => {
  const calendar = taskFixture({
    frequency: { interval: 1, kind: "INTERVAL", unit: "MONTH" },
    startDate: "2026-01-15",
  });

  expect(nextTime(calendar, "2026-12-24", "2026-12-15")).toBe("2027-01-15");
});

it("SHOULD send the day only WHEN it is editable, the trimmed note AND the person", () => {
  expect(
    toMarkInput({
      doneById: "u-2",
      doneOn: "2026-12-20",
      editableDoneOn: true,
      note: "  Changed the filter ",
    }),
  ).toEqual({
    doneById: "u-2",
    doneOn: "2026-12-20",
    note: "Changed the filter",
    status: "DONE",
  });
  expect(
    toMarkInput({ doneOn: "2026-12-20", editableDoneOn: false, note: "  " }),
  ).toEqual({ status: "DONE" });
});

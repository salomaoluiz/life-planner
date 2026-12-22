import { summary } from "../mocks/goal.mocks";
import {
  deadlineParams,
  goalDetailPath,
  goalSourcesLine,
  itemDateText,
  monthLine,
  monthsBetween,
  nextMonthOf,
  percentText,
  sourceKindKey,
  sourceModeKey,
} from "./goalFormat";

const TAG = "pt-BR";

it("SHOULD build the detail path AND the sources line", () => {
  expect(goalDetailPath("goal-1")).toBe("/financial/goals/detail/goal-1");
  expect(goalSourcesLine(summary.sources)).toBe("Savings + Bond");
});

it("SHOULD say what is left WHEN the month item is open", () => {
  const line = monthLine(summary, TAG, "2026-12-03");

  expect(line?.key).toBe("financial.goals.saveThisMonth");
  expect(line?.params.amount).toMatch(/885/);
  expect(line?.action).toBeUndefined();
});

it("SHOULD say the month is saved WHEN nothing is left", () => {
  const line = monthLine(
    { ...summary, current: { ...summary.current!, left: 0 }, state: "AHEAD" },
    TAG,
    "2026-12-03",
  );

  expect(line?.key).toBe("financial.goals.monthDoneAmounts");
  expect(line?.params).toMatchObject({ month: "dezembro" });
});

it("SHOULD say the month was skipped", () => {
  expect(
    monthLine(
      { ...summary, current: { ...summary.current!, skipped: true } },
      TAG,
      "2026-12-03",
    )?.key,
  ).toBe("financial.goals.monthSkipped");
});

it("SHOULD offer to archive a done goal AND to change the deadline of an overdue one", () => {
  expect(
    monthLine(
      { ...summary, doneMonth: "2026-09", state: "DONE" },
      TAG,
      "2026-12-03",
    ),
  ).toMatchObject({ action: "archive", key: "financial.goals.doneIn" });
  expect(
    monthLine({ ...summary, state: "OVERDUE" }, TAG, "2026-12-03"),
  ).toMatchObject({
    action: "changeDeadline",
    key: "financial.goals.overdueLeft",
  });
});

it("SHOULD draw no month line WHEN there is no source or no current month", () => {
  expect(
    monthLine({ ...summary, state: "NO_SOURCE" }, TAG, "2026-12-03"),
  ).toBeUndefined();
  expect(
    monthLine({ ...summary, current: null }, TAG, "2026-12-03"),
  ).toBeUndefined();
});

it("SHOULD compute months, the next month AND the percent", () => {
  expect(monthsBetween("2026-12", "2027-06")).toBe(7);
  expect(monthsBetween("2027-06", "2026-12")).toBe(0);
  expect(nextMonthOf("2026-12")).toBe("2027-01");
  expect(nextMonthOf("2026-03")).toBe("2026-04");
  expect(percentText(4249)).toBe("42%");
  expect(deadlineParams(summary, TAG)).toMatchObject({ count: 13 });
});

it("SHOULD name the kind AND the mode of a source", () => {
  expect(sourceKindKey(summary.sources[0])).toBe(
    "financial.goals.detail.source.account",
  );
  expect(sourceKindKey(summary.sources[1])).toBe(
    "financial.goals.detail.source.asset",
  );
  expect(sourceModeKey(summary.sources[0])).toBe("financial.goals.mode.whole");
  expect(sourceModeKey({ ...summary.sources[0], mode: "SINCE_START" })).toBe(
    "financial.goals.mode.sinceStart",
  );
  expect(sourceModeKey(summary.sources[1])).toBeUndefined();
});

it("SHOULD write the item day AND clamp it to a short month", () => {
  expect(itemDateText("2026-12", 5, "en-US")).toBe("Dec 5");
  expect(itemDateText("2027-02", 31, "en-US")).toBe("Feb 28");
});

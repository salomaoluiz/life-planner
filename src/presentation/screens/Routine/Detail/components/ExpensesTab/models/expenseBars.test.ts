import { monthBars, taskBars } from "./expenseBars";
import { summaryFixture } from "./expenses.fixture";

it("SHOULD build the month bars with the largest at 100, the current one highlighted AND a spoken value", () => {
  expect(monthBars(summaryFixture(), "2026-12", "en-US")).toEqual([
    {
      accessibilityLabel: "nov: R$80.00",
      current: false,
      label: "nov",
      percent: 80,
      testID: "routines.expenses.monthBars.2026-11",
    },
    {
      accessibilityLabel: "dec: R$100.00",
      current: true,
      label: "dec",
      percent: 100,
      testID: "routines.expenses.monthBars.2026-12",
    },
  ]);
});

it("SHOULD sort the task bars by value, name them AND call a row with no task Routine only", () => {
  expect(
    taskBars(
      summaryFixture(),
      { "t-1": "Yearly vaccine" },
      "Routine only",
      "en-US",
    ),
  ).toEqual([
    {
      label: "Yearly vaccine",
      percent: 100,
      testID: "routines.expenses.taskBars.t-1",
      value: "R$100.00",
    },
    {
      label: "Routine only",
      percent: 73,
      testID: "routines.expenses.taskBars.none",
      value: "R$73.00",
    },
    {
      label: "Routine only",
      percent: 50,
      testID: "routines.expenses.taskBars.t-2",
      value: "R$50.00",
    },
  ]);
});

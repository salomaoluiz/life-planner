import { fireEvent, render, screen } from "@tests";

import { defaultTaskForm, TaskFormState } from "../models/taskFormMapping";
import FrequencyFields from "./FrequencyFields";

function setup(overrides: Partial<TaskFormState>) {
  const handlers = {
    onEveryIntervalChange: jest.fn(),
    onEveryUnitChange: jest.fn(),
    onOnceDateChange: jest.fn(),
    onTimesChange: jest.fn(),
    onWeekdaysChange: jest.fn(),
    onWeeksChange: jest.fn(),
  };

  render(
    <FrequencyFields
      {...handlers}
      state={{ ...defaultTaskForm("2026-12-21"), ...overrides }}
    />,
  );

  return handlers;
}

it("SHOULD show nothing for Every day", () => {
  setup({ frequency: "daily" });

  expect(screen.queryByTestId("routines.task.weekday.1")).toBeNull();
  expect(screen.queryByTestId("routines.task.interval")).toBeNull();
});

it("SHOULD toggle weekdays AND step the weeks", () => {
  const handlers = setup({ frequency: "weekdays", weekdays: [1], weeks: 2 });

  fireEvent.press(screen.getByTestId("routines.task.weekday.3"));
  fireEvent.press(screen.getByTestId("routines.task.weeks-increase"));

  expect(handlers.onWeekdaysChange).toHaveBeenCalledWith([1, 3]);
  expect(handlers.onWeeksChange).toHaveBeenCalledWith(3);
  expect(screen.getByLabelText("routines.weekday.long.1")).toBeOnTheScreen();
});

it("SHOULD step the interval AND choose the unit for Every...", () => {
  const handlers = setup({
    everyInterval: 3,
    everyUnit: "MONTH",
    frequency: "every",
  });

  fireEvent.press(screen.getByTestId("routines.task.interval-increase"));
  fireEvent.press(screen.getByTestId("routines.task.unit-YEAR"));

  expect(handlers.onEveryIntervalChange).toHaveBeenCalledWith(4);
  expect(handlers.onEveryUnitChange).toHaveBeenCalledWith("YEAR");
});

it("SHOULD step the times a week", () => {
  const handlers = setup({ frequency: "timesPerWeek", times: 2 });

  fireEvent.press(screen.getByTestId("routines.task.times-decrease"));

  expect(handlers.onTimesChange).toHaveBeenCalledWith(1);
  expect(screen.getByText("routines.task.timesSuffix")).toBeOnTheScreen();
});

it("SHOULD show the date field for Once", () => {
  setup({ frequency: "once" });

  expect(screen.getByTestId("routines.task.once-date")).toBeOnTheScreen();
});

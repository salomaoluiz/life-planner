import { fireEvent, render, screen } from "@tests";

import TimeOfDayField, { TimeOfDayFieldProps } from "./TimeOfDayField";

function setup(overrides: Partial<TimeOfDayFieldProps> = {}) {
  const props = {
    choice: "exact" as const,
    error: false,
    onChoiceChange: jest.fn(),
    onPeriodChange: jest.fn(),
    onTimeChange: jest.fn(),
    period: "MORNING" as const,
    time: "20:00",
    ...overrides,
  };

  render(<TimeOfDayField {...props} />);

  return props;
}

it("SHOULD show the time field AND switch the kind", () => {
  const props = setup();

  fireEvent.changeText(screen.getByTestId("routines.task.time"), "2130");
  fireEvent.press(screen.getByTestId("routines.task.time-period"));
  fireEvent.press(screen.getByTestId("routines.task.time-any"));

  expect(props.onTimeChange).toHaveBeenCalledWith("2130");
  expect(props.onChoiceChange).toHaveBeenCalledWith("period");
  expect(props.onChoiceChange).toHaveBeenCalledWith("any");
});

it("SHOULD show the periods AND pick one", () => {
  const props = setup({ choice: "period" });

  fireEvent.press(screen.getByTestId("routines.task.period.EVENING"));

  expect(props.onPeriodChange).toHaveBeenCalledWith("EVENING");
  expect(screen.queryByTestId("routines.task.time")).toBeNull();
});

it("SHOULD explain any time AND flag a wrong time", () => {
  setup({ choice: "any" });
  expect(screen.getByText("routines.task.anyHint")).toBeOnTheScreen();
  screen.unmount();

  setup({ error: true });
  expect(
    screen.getAllByText("routines.task.time.field").length,
  ).toBeGreaterThan(1);
});

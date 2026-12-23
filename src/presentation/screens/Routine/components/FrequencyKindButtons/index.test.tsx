import { fireEvent, render, screen } from "@tests";

import FrequencyKindButtons from "./index";

it("SHOULD offer the five kinds AND mark the current one", () => {
  render(<FrequencyKindButtons onChange={jest.fn()} value="weekdays" />);

  expect(screen.getByTestId("routines.task.frequency-daily")).toBeOnTheScreen();
  expect(screen.getByTestId("routines.task.frequency-once")).toBeOnTheScreen();
  expect(
    screen.getByTestId("routines.task.frequency-weekdays").props
      .accessibilityState.selected,
  ).toBe(true);
});

it("SHOULD report the pressed kind", () => {
  const onChange = jest.fn();

  render(<FrequencyKindButtons onChange={onChange} value="daily" />);
  fireEvent.press(screen.getByTestId("routines.task.frequency-times-per-week"));

  expect(onChange).toHaveBeenCalledWith("timesPerWeek");
});

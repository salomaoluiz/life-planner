import { render, screen } from "@tests";

import DateRangeFields from "./DateRangeFields";

it("SHOULD show the start AND the end date", () => {
  render(
    <DateRangeFields
      endDate=""
      error={false}
      onEndChange={jest.fn()}
      onStartChange={jest.fn()}
      startDate="2026-12-21"
    />,
  );

  expect(screen.getByTestId("routines.task.start")).toBeOnTheScreen();
  expect(screen.getByTestId("routines.task.end")).toBeOnTheScreen();
});

it("SHOULD say the dates are wrong", () => {
  render(
    <DateRangeFields
      endDate="2026-12-01"
      error
      onEndChange={jest.fn()}
      onStartChange={jest.fn()}
      startDate="2026-12-21"
    />,
  );

  expect(
    screen.getByText("routines.errors.TASK_DATES_INVALID"),
  ).toBeOnTheScreen();
});

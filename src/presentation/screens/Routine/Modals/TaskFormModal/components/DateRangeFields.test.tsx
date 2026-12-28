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

it("SHOULD leave both dates empty WHEN there is no start AND no end", () => {
  render(
    <DateRangeFields
      endDate=""
      error={false}
      onEndChange={jest.fn()}
      onStartChange={jest.fn()}
      startDate=""
    />,
  );

  expect(screen.getByTestId("routines.task.start")).toBeOnTheScreen();
  expect(screen.getByTestId("routines.task.end")).toBeOnTheScreen();
});

it("SHOULD show an end date WITHOUT a start date", () => {
  render(
    <DateRangeFields
      endDate="2026-12-30"
      error={false}
      onEndChange={jest.fn()}
      onStartChange={jest.fn()}
      startDate=""
    />,
  );

  expect(screen.getByTestId("routines.task.end")).toBeOnTheScreen();
});

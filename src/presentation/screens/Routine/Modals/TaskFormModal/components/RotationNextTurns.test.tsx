import { render, screen } from "@tests";

import RotationNextTurns from "./RotationNextTurns";

const turns = [
  { date: "2026-12-21", dateLabel: "Mon 21 Dec", isToday: true, name: "Ana" },
  { date: "2026-12-22", dateLabel: "Tue 22 Dec", isToday: false, name: "Bia" },
];

it("SHOULD list the dates with the person AND the Today badge only on today", () => {
  render(<RotationNextTurns compact={false} turns={turns} />);

  expect(
    screen.getByTestId("routines.taskForm.rotation.next"),
  ).toBeOnTheScreen();
  expect(
    screen.getByTestId("routines.taskForm.rotation.nextRow.0"),
  ).toBeOnTheScreen();
  expect(
    screen.getByTestId("routines.taskForm.rotation.nextRow.1"),
  ).toBeOnTheScreen();
  expect(screen.getByText("Mon 21 Dec")).toBeOnTheScreen();
  expect(screen.getByText("Bia")).toBeOnTheScreen();
  expect(
    screen.getAllByText("routines.tasks.form.rotation.today"),
  ).toHaveLength(1);
  expect(
    screen.getByText("routines.tasks.form.rotation.calendarHint"),
  ).toBeOnTheScreen();
});

it("SHOULD show only the hint WHEN there are no turns", () => {
  render(<RotationNextTurns compact turns={[]} />);

  expect(screen.queryByTestId("routines.taskForm.rotation.next")).toBeNull();
  expect(
    screen.getByText("routines.tasks.form.rotation.calendarHint"),
  ).toBeOnTheScreen();
});

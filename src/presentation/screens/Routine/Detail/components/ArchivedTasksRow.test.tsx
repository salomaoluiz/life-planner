import { fireEvent, render, screen } from "@tests";

import ArchivedTasksRow from "./ArchivedTasksRow";

const tasks = [
  { archivedAt: "2026-11-10T10:00:00Z", id: "a-1", name: "Clean the gutter" },
];

function setup(expanded: boolean, onReactivate?: jest.Mock) {
  const onToggle = jest.fn();

  render(
    <ArchivedTasksRow
      expanded={expanded}
      onReactivate={onReactivate}
      onToggle={onToggle}
      tasks={tasks}
    />,
  );

  return onToggle;
}

it("SHOULD show only the count WHEN collapsed AND toggle on press", () => {
  const onToggle = setup(false);

  expect(screen.queryByText("Clean the gutter")).toBeNull();
  fireEvent.press(screen.getByTestId("routines.detail.archived-row"));

  expect(onToggle).toHaveBeenCalled();
});

it("SHOULD list each task with its date AND a Reactivate WHEN expanded", () => {
  const onReactivate = jest.fn();

  setup(true, onReactivate);
  fireEvent.press(screen.getByTestId("routines.detail.reactivate-task.a-1"));

  expect(screen.getByText("Clean the gutter")).toBeOnTheScreen();
  expect(screen.getByText(/routines.detail.since/)).toBeOnTheScreen();
  expect(onReactivate).toHaveBeenCalledWith("a-1");
});

it("SHOULD not offer Reactivate WHEN the routine is read only", () => {
  setup(true);

  expect(
    screen.queryByTestId("routines.detail.reactivate-task.a-1"),
  ).toBeNull();
});

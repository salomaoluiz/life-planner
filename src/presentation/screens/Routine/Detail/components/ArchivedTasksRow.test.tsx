import { fireEvent, render, screen } from "@tests";

import ArchivedTasksRow from "./ArchivedTasksRow";

const tasks = [
  {
    archivedAt: "2026-11-10T10:00:00Z",
    history: null,
    id: "a-1",
    name: "Clean the gutter",
  },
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

describe("frozen numbers AND View history (spec 182)", () => {
  it("SHOULD word the frozen streak AND rate AND open the history", () => {
    const onViewHistory = jest.fn();

    render(
      <ArchivedTasksRow
        expanded
        onToggle={jest.fn()}
        onViewHistory={onViewHistory}
        tasks={[
          {
            archivedAt: "2026-11-30T10:00:00Z",
            history: { rate30: 75, streak: 3 },
            id: "a-2",
            name: "Clean the gutter",
          },
        ]}
      />,
    );

    expect(
      screen.getByText(/routines.detail.archived.frozen/),
    ).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId("routines.detail.archived.a-2.history"));

    expect(onViewHistory).toHaveBeenCalledWith("a-2");
  });

  it("SHOULD print a dash for a null rate", () => {
    render(
      <ArchivedTasksRow
        expanded
        onToggle={jest.fn()}
        tasks={[
          {
            archivedAt: "2026-11-30T10:00:00Z",
            history: { rate30: null, streak: 0 },
            id: "a-2",
            name: "Gutter",
          },
        ]}
      />,
    );

    expect(screen.getByText(/"rate":"—"/)).toBeOnTheScreen();
  });
});

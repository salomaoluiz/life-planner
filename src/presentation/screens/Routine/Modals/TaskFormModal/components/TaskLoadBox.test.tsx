import { render, screen } from "@tests";

import TaskLoadBox, { TaskLoadBoxProps } from "./TaskLoadBox";

const load: TaskLoadBoxProps["load"] = {
  count: 7,
  mine: { assigneeId: "u-1", mean: 11.33, points: 21 },
  mineIsSelf: true,
  mineName: "Ana",
  mode: "ASSIGNEES",
  ownerNames: ["Ana"],
  perMonth: false,
  points: 28,
};

it("SHOULD show the big number AND who keeps the task AND the planned load", () => {
  render(<TaskLoadBox compact={false} load={load} weight={4} />);

  expect(screen.getByTestId("routines.taskForm.load.points")).toHaveTextContent(
    "28",
  );
  expect(screen.getByText("routines.tasks.form.load.title")).toBeOnTheScreen();
  expect(screen.getByText(/routines.tasks.form.load.owner/)).toBeOnTheScreen();
  expect(screen.getByText(/routines.tasks.form.load.yours/)).toBeOnTheScreen();
});

it("SHOULD name the other person WHEN the assignee is not the user", () => {
  render(
    <TaskLoadBox
      compact={false}
      load={{ ...load, mineIsSelf: false, mineName: "Bia" }}
      weight={4}
    />,
  );

  expect(screen.getByText(/routines.tasks.form.load.theirs/)).toBeOnTheScreen();
});

it("SHOULD show no planned load WITHOUT a balance, AND the month text for a monthly task", () => {
  render(
    <TaskLoadBox
      compact={false}
      load={{
        ...load,
        mine: null,
        mode: "ROTATION",
        perMonth: true,
        points: 3,
      }}
      weight={3}
    />,
  );

  expect(screen.queryByText(/routines.tasks.form.load.yours/)).toBeNull();
  expect(
    screen.getByText(/routines.tasks.form.load.perMonthRest/),
  ).toBeOnTheScreen();
});

it("SHOULD be one compact sentence on the phone", () => {
  render(<TaskLoadBox compact load={load} weight={4} />);

  expect(screen.getByTestId("routines.taskForm.load")).toBeOnTheScreen();
  expect(screen.getByTestId("routines.taskForm.load.points")).toBeOnTheScreen();
  expect(screen.queryByText(/routines.tasks.form.load.title/)).toBeNull();
});

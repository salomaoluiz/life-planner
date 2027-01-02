import { fireEvent, render, screen } from "@tests";

import { PointsGoalUI } from "@screens/Routine/Points/models/PointsUIModel";

import GoalCard from "./";

const goal: PointsGoalUI = {
  ratio: 0.83,
  reached: false,
  reachedText: "Goal reached: Dinner out",
  rewardText: "Dinner out",
  statusText: "260 to go",
  title: "1,240 of 1,500",
};

it("SHOULD show the progress AND open the editor", () => {
  const onEdit = jest.fn();

  render(
    <GoalCard compact={false} goal={goal} onEdit={onEdit} readOnly={false} />,
  );
  fireEvent.press(screen.getByTestId("routines.points.goal.edit"));

  expect(screen.getByTestId("routines.points.goal")).toBeOnTheScreen();
  expect(screen.getByText("260 to go")).toBeOnTheScreen();
  expect(onEdit).toHaveBeenCalled();
});

it("SHOULD offer to set the goal WHEN there is none", () => {
  render(<GoalCard compact goal={null} onEdit={jest.fn()} readOnly={false} />);

  expect(screen.getByText("routines.points.goal.empty")).toBeOnTheScreen();
  expect(screen.getByText("routines.points.goal.set")).toBeOnTheScreen();
});

it("SHOULD say the goal was reached", () => {
  render(
    <GoalCard
      compact={false}
      goal={{ ...goal, ratio: 1, reached: true, statusText: goal.reachedText }}
      onEdit={jest.fn()}
      readOnly={false}
    />,
  );

  expect(screen.getByText("Goal reached: Dinner out")).toBeOnTheScreen();
});

it("SHOULD NOT offer the editor on a read-only family", () => {
  render(<GoalCard compact={false} goal={goal} onEdit={jest.fn()} readOnly />);

  expect(screen.queryByTestId("routines.points.goal.edit")).toBeNull();
});

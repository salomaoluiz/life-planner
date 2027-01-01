import { fireEvent, render, screen } from "@tests";

import { PointsRewardUI } from "@screens/Routine/Points/models/PointsUIModel";

import RewardsBlock from "./";

const rewards: PointsRewardUI[] = [
  {
    actionLabel: "Redeem",
    canRedeem: true,
    id: "w-1",
    name: "Movie",
    pointsText: "30 pts",
  },
  {
    actionLabel: "80 to go",
    canRedeem: false,
    description: "A whole night",
    id: "w-2",
    name: "Night off",
    pointsText: "300 pts",
  },
];

function setup(readOnly = false, list = rewards) {
  const props = { onEdit: jest.fn(), onRedeem: jest.fn() };

  render(
    <RewardsBlock
      compact={false}
      readOnly={readOnly}
      rewards={list}
      {...props}
    />,
  );

  return props;
}

it("SHOULD redeem an affordable reward, keep the missing text on the other AND edit", () => {
  const props = setup();

  fireEvent.press(screen.getByTestId("routines.points.reward.w-1.redeem"));
  fireEvent.press(screen.getByTestId("routines.points.reward.w-2.edit"));

  expect(props.onRedeem).toHaveBeenCalledWith("w-1");
  expect(props.onEdit).toHaveBeenCalledWith("w-2");
  expect(screen.getByText("80 to go")).toBeOnTheScreen();
});

it("SHOULD NOT redeem WHEN the points are missing", () => {
  const props = setup();

  fireEvent.press(screen.getByTestId("routines.points.reward.w-2.redeem"));

  expect(props.onRedeem).not.toHaveBeenCalled();
});

it("SHOULD say there is no reward yet", () => {
  setup(false, []);

  expect(screen.getByText("routines.points.reward.empty")).toBeOnTheScreen();
});

it("SHOULD hide the actions on a read-only family", () => {
  setup(true);

  expect(screen.queryByTestId("routines.points.reward.w-1.redeem")).toBeNull();
});

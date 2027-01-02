import { render, screen } from "@tests";

import { PointsMemberUI } from "@screens/Routine/Points/models/PointsUIModel";

import BalanceCards from "./";

const members: PointsMemberUI[] = [
  {
    balanceText: "340 points",
    isMe: true,
    name: "You",
    negative: false,
    subText: "120 reserved · 220 available",
    userId: "u-1",
  },
  {
    balanceText: "minus 15 points",
    hint: "A task was undone after a reward.",
    isMe: false,
    name: "Ana",
    negative: true,
    subText: "all available",
    userId: "u-2",
  },
];

it.each([false, true])(
  "SHOULD draw one card per member in the order received (compact: %s)",
  (compact) => {
    render(<BalanceCards compact={compact} members={members} />);

    expect(screen.getByTestId("routines.points.balances")).toBeOnTheScreen();
    expect(screen.getByTestId("routines.points.member.u-1")).toBeOnTheScreen();
    expect(screen.getByTestId("routines.points.member.u-2")).toBeOnTheScreen();
    expect(screen.getByText("You")).toBeOnTheScreen();
  },
);

it("SHOULD say a negative balance in words AND show its hint", () => {
  render(<BalanceCards compact={false} members={members} />);

  expect(screen.getByText("minus 15 points")).toBeOnTheScreen();
  expect(
    screen.getByText("A task was undone after a reward."),
  ).toBeOnTheScreen();
});

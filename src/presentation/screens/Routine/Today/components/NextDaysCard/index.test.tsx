import { fireEvent, render, screen } from "@tests";

import NextDaysCard, { NextDayItem } from "./index";

const item: NextDayItem = {
  dueDate: "2026-12-22",
  label: "Tue 22 · Morning",
  name: "Water plants",
  readOnly: false,
  routineColor: "#0E6B4F",
  routineIcon: "home",
  taskId: "t-1",
};

it("SHOULD list the next occurrences AND mark one ahead with Do it now", () => {
  const onDoNow = jest.fn();
  render(
    <NextDaysCard items={[item]} onDoNow={onDoNow} title="Next days · 1" />,
  );

  expect(screen.getByText("Next days · 1")).toBeOnTheScreen();
  expect(screen.getByText("Tue 22 · Morning")).toBeOnTheScreen();

  fireEvent.press(
    screen.getByTestId("routines.today.next-do-now.t-1.2026-12-22"),
  );

  expect(onDoNow).toHaveBeenCalledWith(item);
});

it("SHOULD draw the list AND the hint, without the card title, WHEN bare", () => {
  render(<NextDaysCard bare items={[item]} onDoNow={jest.fn()} title="Next" />);

  expect(screen.queryByText("Next")).toBeNull();
  expect(screen.getByText("routines.today.nextHint")).toBeOnTheScreen();
  expect(screen.getByText("Water plants")).toBeOnTheScreen();
});

it("SHOULD NOT offer Do it now on a read-only family", () => {
  render(
    <NextDaysCard
      items={[{ ...item, readOnly: true }]}
      onDoNow={jest.fn()}
      title="Next"
    />,
  );

  expect(
    screen.queryByTestId("routines.today.next-do-now.t-1.2026-12-22"),
  ).toBeNull();
});

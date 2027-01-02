import { fireEvent, render, screen } from "@tests";

import { toChipUI } from "@screens/Routine/Week/models/RoutineWeekUIModel";

import WeekCell from "./index";

function chip(comments?: { count: number; unread: boolean }) {
  return {
    accessibilityLabel: "Dishes, pending",
    item: {
      comments,
      dueDate: "2026-12-22",
      taskId: "t-1",
    },
    key: "t-1|2026-12-22",
    label: "Dishes",
    state: "pending",
  } as unknown as ReturnType<typeof toChipUI>;
}

function setup(value: ReturnType<typeof toChipUI>) {
  const onComments = jest.fn();

  render(
    <WeekCell
      chips={[value]}
      date="2026-12-22"
      expanded={false}
      onComments={onComments}
      onSelect={jest.fn()}
      onToggle={jest.fn()}
      rowId="u-1"
    />,
  );

  return onComments;
}

it("SHOULD put the comment counter in the chip corner AND open the conversation (spec 190)", () => {
  const value = chip({ count: 3, unread: true });
  const onComments = setup(value);

  fireEvent.press(
    screen.getByTestId("routines.week.chip.t-1.2026-12-22.comments"),
  );

  expect(onComments).toHaveBeenCalledWith(value);
  expect(screen.getByTestId("routines.week.item.t-1.2026-12-22")).toBeTruthy();
});

it("SHOULD draw no counter WHEN the occurrence has no comments (spec 190)", () => {
  setup(chip());

  expect(
    screen.queryByTestId("routines.week.chip.t-1.2026-12-22.comments"),
  ).toBeNull();
});

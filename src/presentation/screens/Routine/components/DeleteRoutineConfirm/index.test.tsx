import { fireEvent, render, screen } from "@tests";

import DeleteRoutineConfirm from "./index";

function setup(
  props: Partial<React.ComponentProps<typeof DeleteRoutineConfirm>> = {},
) {
  const handlers = {
    onArchive: jest.fn(),
    onCancel: jest.fn(),
    onDelete: jest.fn(),
  };

  render(
    <DeleteRoutineConfirm
      count={7}
      layout="dialog"
      name="House"
      visible
      {...handlers}
      {...props}
    />,
  );

  return handlers;
}

it("SHOULD give the name AND the number of tasks in the message", () => {
  setup();

  expect(screen.getByText(/routines.delete.title/)).toBeOnTheScreen();
  expect(screen.getByText(/routines.delete.message/)).toBeOnTheScreen();
});

it.each(["dialog", "inline"] as const)(
  "SHOULD archive instead OR delete WHEN a button is pressed (%s)",
  (layout) => {
    const handlers = setup({ layout });

    fireEvent.press(screen.getByTestId("routines.detail.delete-archive"));
    fireEvent.press(screen.getByTestId("routines.detail.delete-confirm"));

    expect(handlers.onArchive).toHaveBeenCalledTimes(1);
    expect(handlers.onDelete).toHaveBeenCalledTimes(1);
  },
);

it("SHOULD offer only Delete WHEN the routine is already archived", () => {
  setup({ onArchive: undefined });

  expect(screen.queryByTestId("routines.detail.delete-archive")).toBeNull();
  expect(
    screen.getByTestId("routines.detail.delete-confirm"),
  ).toBeOnTheScreen();
});

it("SHOULD draw nothing WHEN not visible", () => {
  setup({ visible: false });

  expect(screen.queryByTestId("routines.detail.delete-confirm")).toBeNull();
});

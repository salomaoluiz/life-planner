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

it("SHOULD count the marks already made WHEN there are some (spec 174)", () => {
  setup({ marks: 12 });

  expect(
    screen.getByText(/routines.delete.messageWithMarks/),
  ).toBeOnTheScreen();
  expect(screen.getByText(/"marks":12/)).toBeOnTheScreen();
});

it("SHOULD keep the 173 text WHEN there are no marks", () => {
  setup({ marks: 0 });

  expect(screen.getByText(/routines.delete.message \{/)).toBeOnTheScreen();
  expect(screen.queryByText(/messageWithMarks/)).toBeNull();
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

it("SHOULD add the line about the linked expenses WHEN there are some, in both layouts (spec 187)", () => {
  setup({ linkedExpenses: 2 });

  expect(
    screen.getByTestId("routines.detail.delete-linked-expenses"),
  ).toHaveTextContent(/routines.delete.linkedExpenses_other.*"count":2/);
  expect(screen.getByText(/routines.delete.message/)).toBeOnTheScreen();

  screen.unmount();
  setup({ layout: "inline", linkedExpenses: 1 });

  expect(
    screen.getByTestId("routines.detail.delete-linked-expenses"),
  ).toHaveTextContent(/routines.delete.linkedExpenses_one/);
});

it("SHOULD show no line WHEN no expense is linked (spec 187)", () => {
  setup({ linkedExpenses: 0 });
  expect(
    screen.queryByTestId("routines.detail.delete-linked-expenses"),
  ).toBeNull();

  screen.unmount();
  setup();
  expect(
    screen.queryByTestId("routines.detail.delete-linked-expenses"),
  ).toBeNull();
});

it("SHOULD say how many marks AND comments go WHEN the routine has comments (spec 190)", () => {
  setup({ comments: 27, marks: 142 });

  expect(
    screen.getByTestId("routines.detail.delete-comments"),
  ).toBeOnTheScreen();
  expect(
    screen.getByText(/routines.delete.counts.*"comments":27.*"marks":142/),
  ).toBeOnTheScreen();
});

it("SHOULD add no comments line WHEN there are none (spec 190)", () => {
  setup({ comments: 0, marks: 3 });

  expect(screen.queryByTestId("routines.detail.delete-comments")).toBeNull();
});

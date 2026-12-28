import { fireEvent, render, screen } from "@tests";

import AssigneeChips from "./AssigneeChips";

const members = [
  { isSelf: true, name: "Ana", userId: "u-1" },
  { isSelf: false, name: "Bia", userId: "u-2" },
];

it("SHOULD show You first, the other members AND the hint", () => {
  render(<AssigneeChips members={members} onChange={jest.fn()} value={[]} />);

  expect(screen.getByText("routines.task.you")).toBeOnTheScreen();
  expect(screen.getByText("Bia")).toBeOnTheScreen();
  expect(screen.getByText("routines.task.assigneesHint")).toBeOnTheScreen();
});

it("SHOULD add AND remove an assignee", () => {
  const onChange = jest.fn();

  render(
    <AssigneeChips members={members} onChange={onChange} value={["u-1"]} />,
  );
  fireEvent.press(screen.getByTestId("routines.task.assignee.u-2"));
  fireEvent.press(screen.getByTestId("routines.task.assignee.u-1"));

  expect(onChange).toHaveBeenNthCalledWith(1, ["u-1", "u-2"]);
  expect(onChange).toHaveBeenNthCalledWith(2, []);
});

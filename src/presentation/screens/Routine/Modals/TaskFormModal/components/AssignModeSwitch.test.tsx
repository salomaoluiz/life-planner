import { fireEvent, render, screen } from "@tests";

import AssignModeSwitch from "./AssignModeSwitch";

it("SHOULD show People and Rotation AND call onChange with the other mode", () => {
  const onChange = jest.fn();

  render(<AssignModeSwitch onChange={onChange} value="ASSIGNEES" />);
  fireEvent.press(screen.getByTestId("routines.taskForm.assignMode.ROTATION"));

  expect(onChange).toHaveBeenCalledWith("ROTATION");
  expect(
    screen.getByText("routines.tasks.form.assignMode.people"),
  ).toBeOnTheScreen();
});

it("SHOULD NOT call onChange WHEN the selected mode is pressed again", () => {
  const onChange = jest.fn();

  render(<AssignModeSwitch onChange={onChange} value="ROTATION" />);
  fireEvent.press(screen.getByTestId("routines.taskForm.assignMode.ROTATION"));

  expect(onChange).not.toHaveBeenCalled();
});

it("SHOULD be inert and say why for a one-time task", () => {
  const onChange = jest.fn();

  render(
    <AssignModeSwitch
      disabledReason="ONCE"
      onChange={onChange}
      value="ASSIGNEES"
    />,
  );
  fireEvent.press(screen.getByTestId("routines.taskForm.assignMode.ROTATION"));

  expect(onChange).not.toHaveBeenCalled();
  expect(
    screen.getByText("routines.tasks.form.rotation.onceDisabled"),
  ).toBeOnTheScreen();
});

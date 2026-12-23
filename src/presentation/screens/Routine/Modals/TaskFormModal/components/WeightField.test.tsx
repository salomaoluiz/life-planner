import { fireEvent, render, screen } from "@tests";

import WeightField from "./WeightField";

it("SHOULD show the label, the hint AND five radios with the weight 4 checked", () => {
  render(<WeightField compact={false} onChange={jest.fn()} value={4} />);

  expect(
    screen.getByText("routines.tasks.form.weight.label"),
  ).toBeOnTheScreen();
  expect(screen.getByText("routines.tasks.form.weight.hint")).toBeOnTheScreen();
  expect(
    screen.getByTestId("routines.taskForm.weight").props.accessibilityRole,
  ).toBe("radiogroup");
  expect(
    screen.getByTestId("routines.taskForm.weight.4").props.accessibilityState
      .checked,
  ).toBe(true);
  expect(screen.getByText("routines.tasks.form.weight.3")).toBeOnTheScreen();
});

it("SHOULD pick a weight", () => {
  const onChange = jest.fn();

  render(<WeightField compact={false} onChange={onChange} value={2} />);
  fireEvent.press(screen.getByTestId("routines.taskForm.weight.5"));

  expect(onChange).toHaveBeenCalledWith(5);
});

it("SHOULD show the selected label under the row on the phone, with no label in the tiles", () => {
  render(<WeightField compact onChange={jest.fn()} value={4} />);

  expect(
    screen.getAllByText(/routines.tasks.form.weight.selected/),
  ).toHaveLength(1);
  expect(screen.queryByText("routines.tasks.form.weight.3")).toBeNull();
});

import { fireEvent, render, screen } from "@tests";

import RoutineColorPicker from "./index";

it("SHOULD list the shared palette AND call onChange with the picked color", () => {
  const onChange = jest.fn();

  render(<RoutineColorPicker onChange={onChange} value="#6366F1" />);

  fireEvent.press(screen.getByTestId("routines.form.swatches-swatch-#10B981"));

  expect(onChange).toHaveBeenCalledWith("#10B981");
  expect(
    screen.getByTestId("routines.form.swatches-swatch-#6366F1").props
      .accessibilityState.selected,
  ).toBe(true);
});

it("SHOULD show the extra option first WHEN it is not in the palette (spec 184)", () => {
  render(
    <RoutineColorPicker
      extraOption={{ label: "Template color", value: "#B45309" }}
      onChange={jest.fn()}
      ring
      value="#B45309"
    />,
  );

  const swatches = screen.getAllByTestId(/^routines\.form\.swatches-swatch-/);

  expect(swatches[0].props.testID).toBe(
    "routines.form.swatches-swatch-#B45309",
  );
  expect(swatches[0].props.accessibilityState.selected).toBe(true);
});

it("SHOULD NOT repeat an extra option that is already in the palette", () => {
  render(
    <RoutineColorPicker
      extraOption={{ label: "Template color", value: "#10B981" }}
      onChange={jest.fn()}
      value="#10B981"
    />,
  );

  expect(
    screen.getAllByTestId("routines.form.swatches-swatch-#10B981"),
  ).toHaveLength(1);
});

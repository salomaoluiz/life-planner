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

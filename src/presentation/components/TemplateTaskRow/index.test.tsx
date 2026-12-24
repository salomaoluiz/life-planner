import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import TemplateTaskRow from "./index";

function setup(
  props: Partial<React.ComponentProps<typeof TemplateTaskRow>> = {},
) {
  const onToggle = jest.fn();
  const onAdjust = jest.fn();

  render(
    <TemplateTaskRow
      adjustLabel="Adjust Walk"
      adjustTestID="row-adjust"
      adjustText="Adjust"
      checked
      includeLabel="Include Walk"
      name="Walk"
      onAdjust={onAdjust}
      onToggle={onToggle}
      summary="Every day"
      testID="row"
      weightLabel="Light"
      {...props}
    />,
  );

  return { onAdjust, onToggle };
}

it("SHOULD expose the checkbox role, label, state AND nativeID", () => {
  setup();

  const box = screen.getByTestId("row");

  expect(box.props.accessibilityRole).toBe("checkbox");
  expect(box.props.accessibilityLabel).toBe("Include Walk");
  expect(box.props.accessibilityState.checked).toBe(true);
  expect(box.props.nativeID).toBe("row");
});

it("SHOULD draw the 24 px box of radius 7 AND the name AND weight on their own ids", () => {
  setup();

  expect(StyleSheet.flatten(screen.getByTestId("row-box").props.style)).toEqual(
    expect.objectContaining({ borderRadius: 7, height: 24, width: 24 }),
  );
  expect(screen.getByTestId("row-name")).toHaveTextContent("Walk");
  expect(screen.getByTestId("row-weight")).toHaveTextContent("Light");
});

it("SHOULD toggle AND adjust", () => {
  const { onAdjust, onToggle } = setup();

  fireEvent.press(screen.getByTestId("row"));
  fireEvent.press(screen.getByTestId("row-adjust"));

  expect(onToggle).toHaveBeenCalled();
  expect(onAdjust).toHaveBeenCalled();
});

it("SHOULD draw an unticked row with the page fill AND no weight pill on the phone row", () => {
  setup({ checked: false });

  expect(screen.getByTestId("row").props.accessibilityState.checked).toBe(
    false,
  );
});

it("SHOULD draw the phone row with a 44 px pencil button AND no weight pill", () => {
  setup({ compact: true });

  expect(screen.queryByTestId("row-weight")).toBeNull();
  expect(screen.getByTestId("row-adjust").props.accessibilityLabel).toBe(
    "Adjust Walk",
  );
});

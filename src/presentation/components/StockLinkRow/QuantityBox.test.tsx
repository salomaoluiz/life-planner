import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import QuantityBox from "./QuantityBox";

const onChange = jest.fn();
const props = {
  height: 40,
  label: "Quantity",
  onChange,
  paddingHorizontal: 10,
  testID: "box",
  value: "200",
};

beforeEach(() => jest.clearAllMocks());

it("SHOULD change the border with the focus AND the error, AND report the typed text", () => {
  const view = render(<QuantityBox {...props} />);
  const idle = StyleSheet.flatten(screen.getByTestId("box").props.style);

  fireEvent(screen.getByTestId("box"), "focus");
  const focused = StyleSheet.flatten(screen.getByTestId("box").props.style);

  fireEvent(screen.getByTestId("box"), "blur");
  fireEvent.changeText(screen.getByTestId("box"), "250");
  view.rerender(<QuantityBox {...props} error />);
  const wrong = StyleSheet.flatten(screen.getByTestId("box").props.style);

  expect(focused.borderColor).not.toBe(idle.borderColor);
  expect(wrong.borderColor).not.toBe(idle.borderColor);
  expect(wrong.borderColor).not.toBe(focused.borderColor);
  expect(onChange).toHaveBeenCalledWith("250");
});

it("SHOULD use the fixed width WHEN given AND lock the field WHEN disabled", () => {
  render(<QuantityBox {...props} disabled width={80} />);

  expect(StyleSheet.flatten(screen.getByTestId("box").props.style)).toEqual(
    expect.objectContaining({ height: 40, width: 80 }),
  );
  expect(screen.getByTestId("box").props.editable).toBe(false);
});

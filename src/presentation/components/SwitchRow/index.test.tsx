import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import SwitchRow from "./index";

it("SHOULD render the label AND the hint, and report the toggle", () => {
  const onToggle = jest.fn();

  render(
    <SwitchRow
      hint={"Future date"}
      label={"Paid"}
      onToggle={onToggle}
      testID={"paid"}
      value={false}
    />,
  );

  expect(screen.getByText("Paid")).toBeOnTheScreen();
  expect(screen.getByText("Future date")).toBeOnTheScreen();
  fireEvent(screen.getByTestId("paid"), "valueChange", true);
  expect(onToggle).toHaveBeenCalledWith(true);
});

it("SHOULD render no hint WHEN none is given", () => {
  render(<SwitchRow label={"Paid"} onToggle={jest.fn()} value />);

  expect(screen.queryByText("Future date")).toBeNull();
});

it("SHOULD be the flat settings row WHEN variant is flat: a line above, padding 14, no fill (spec 180)", () => {
  render(
    <SwitchRow
      label={"Types"}
      onToggle={jest.fn()}
      testID="types"
      value
      variant="flat"
    />,
  );

  const root = StyleSheet.flatten(screen.getByTestId("types-row").props.style);

  expect(root).toEqual(
    expect.objectContaining({
      borderTopWidth: 1,
      gap: 14,
      paddingVertical: 14,
    }),
  );
  expect(root.backgroundColor).toBeUndefined();
  expect(StyleSheet.flatten(screen.getByText("Types").props.style)).toEqual(
    expect.objectContaining({ fontSize: 15 }),
  );
});

it("SHOULD show the badge after the label WHEN given (spec 180)", () => {
  render(
    <SwitchRow
      badge={{ label: "NEW", testID: "new", tone: "income" }}
      label={"Types"}
      onToggle={jest.fn()}
      value
      variant="flat"
    />,
  );

  expect(screen.getByTestId("new-label").props.children).toBe("NEW");
});

it("SHOULD be the page-colored panel WHEN variant is panel: radius 16, padding 16x18 (spec 180)", () => {
  render(
    <SwitchRow
      label={"Mute"}
      onToggle={jest.fn()}
      testID="mute"
      value={false}
      variant="panel"
    />,
  );

  expect(
    StyleSheet.flatten(screen.getByTestId("mute-row").props.style),
  ).toEqual(
    expect.objectContaining({
      borderRadius: 16,
      gap: 14,
      paddingHorizontal: 18,
      paddingVertical: 16,
    }),
  );
});

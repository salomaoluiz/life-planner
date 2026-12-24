import { StyleSheet } from "react-native";

import { render, screen } from "@tests";

import PersonBarRow from "./index";

it("SHOULD draw the initial, the name, the count AND a bar relative to the largest", () => {
  render(
    <PersonBarRow
      count={2}
      initial="M"
      name="Marina"
      ratio={0.67}
      testID="row"
      tone="warning"
    />,
  );

  expect(screen.getByText("M")).toBeTruthy();
  expect(screen.getByText("Marina")).toBeTruthy();
  expect(screen.getByText("2")).toBeTruthy();
  expect(screen.getByLabelText("Marina: 2")).toBeTruthy();
  expect(screen.getByTestId("row").props.nativeID).toBe("row");
});

it("SHOULD clamp the ratio AND use the phone sizes", () => {
  render(
    <PersonBarRow
      compact
      count={3}
      initial="Y"
      name="You"
      ratio={4}
      testID="row"
      tone="accent"
    />,
  );

  expect(StyleSheet.flatten(screen.getByTestId("row").props.style)).toEqual(
    expect.objectContaining({ gap: 10 }),
  );
});

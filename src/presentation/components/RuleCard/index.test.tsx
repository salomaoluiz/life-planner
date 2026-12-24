import { StyleSheet } from "react-native";

import { render, screen } from "@tests";

import RuleCard from "./index";

it("SHOULD draw the title AND every paragraph in a radius 18 card", () => {
  render(<RuleCard lines={["One.", "Two."]} testID="rule" title="When" />);

  expect(screen.getByText("When")).toBeTruthy();
  expect(screen.getByText("One.")).toBeTruthy();
  expect(screen.getByText("Two.")).toBeTruthy();
  expect(StyleSheet.flatten(screen.getByTestId("rule").props.style)).toEqual(
    expect.objectContaining({
      borderRadius: 18,
      gap: 10,
      paddingHorizontal: 18,
      paddingVertical: 16,
    }),
  );
});

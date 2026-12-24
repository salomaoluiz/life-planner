import { StyleSheet } from "react-native";

import { render, screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import ExistingTasksBox from "./index";

it("SHOULD draw the page-colored box of radius 14 with a line per task", () => {
  render(
    <ExistingTasksBox
      lines={["A · same name", "B · same name"]}
      testID="box"
    />,
  );

  expect(StyleSheet.flatten(screen.getByTestId("box").props.style)).toEqual(
    expect.objectContaining({
      backgroundColor: lightTheme.colors.background,
      borderRadius: 14,
      gap: 6,
    }),
  );
  expect(screen.getByText("B · same name")).toBeTruthy();
});

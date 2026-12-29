import { StyleSheet } from "react-native";

import { screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import { setup } from "./mocks/index.mocks";

function swatch() {
  return StyleSheet.flatten(
    screen.getByTestId("key-swatch", { includeHiddenElements: true }).props
      .style,
  );
}

it("SHOULD show the label AND a 14x10 accent swatch for planned", () => {
  setup();

  expect(screen.getByText("Planned")).toBeOnTheScreen();
  expect(swatch()).toMatchObject({
    backgroundColor: lightTheme.colors.accent,
    height: 10,
    width: 14,
  });
});

it("SHOULD draw done as a 14x6 income swatch", () => {
  setup({ kind: "done" });

  expect(swatch()).toMatchObject({
    backgroundColor: lightTheme.colors.income,
    height: 6,
    width: 14,
  });
});

it("SHOULD draw the average as a 2x14 tick", () => {
  setup({ kind: "mean" });

  expect(swatch()).toMatchObject({
    backgroundColor: lightTheme.colors.textPrimary,
    height: 14,
    width: 2,
  });
});

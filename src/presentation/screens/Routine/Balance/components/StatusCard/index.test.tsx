import { StyleSheet } from "react-native";

import { render, screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import StatusCard from "./";

it.each([
  ["balanced", lightTheme.colors.incomeSoft],
  ["unbalanced", lightTheme.colors.warningSoft],
  ["past", lightTheme.colors.surfaceRaised],
] as const)(
  "SHOULD tint a %s week with the soft colour of its tone",
  (kind, background) => {
    render(
      <StatusCard
        compact={false}
        status={{ kind, text: "Text", title: "Title" }}
      />,
    );

    expect(
      StyleSheet.flatten(
        screen.getByTestId("routines.balance.status").props.style,
      ).backgroundColor,
    ).toBe(background);
    expect(screen.getByText("Title")).toBeOnTheScreen();
    expect(screen.getByTestId("routines.balance.statusText")).toHaveTextContent(
      "Text",
    );
  },
);

it("SHOULD be the dense panel on the phone, with no text line on a past week", () => {
  render(
    <StatusCard compact status={{ kind: "past", text: null, title: "Past" }} />,
  );

  expect(
    StyleSheet.flatten(
      screen.getByTestId("routines.balance.status").props.style,
    ).borderRadius,
  ).toBe(16);
  expect(screen.queryByTestId("routines.balance.statusText")).toBeNull();
});

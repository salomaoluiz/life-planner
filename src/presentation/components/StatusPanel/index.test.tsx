import { StyleSheet } from "react-native";

import { screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import { setup } from "./mocks/index.mocks";

function root() {
  return StyleSheet.flatten(screen.getByTestId("panel").props.style);
}

it.each([
  ["income", lightTheme.colors.incomeSoft],
  ["warning", lightTheme.colors.warningSoft],
  ["neutral", lightTheme.colors.surfaceRaised],
] as const)(
  "SHOULD tint a %s panel with its soft colour",
  (tone, background) => {
    setup({ tone });

    expect(root().backgroundColor).toBe(background);
  },
);

it("SHOULD show the title AND the sentence, a status role", () => {
  setup();

  expect(screen.getByText("Uneven split this week")).toBeOnTheScreen();
  expect(screen.getByTestId("panel-text")).toHaveTextContent(/16 pts/);
  expect(screen.getByTestId("panel").props.role).toBe("status");
});

it("SHOULD round by 18 with 20/16 of padding, AND by 16 with 16/14 when dense", () => {
  setup();
  expect(root()).toMatchObject({
    borderRadius: 18,
    paddingHorizontal: 20,
    paddingVertical: 16,
  });
});

it("SHOULD round by 16 WHEN dense", () => {
  setup({ dense: true });

  expect(root()).toMatchObject({
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
  });
});

it("SHOULD drop the sentence on a past week", () => {
  setup({ text: null });

  expect(screen.queryByTestId("panel-text")).toBeNull();
});

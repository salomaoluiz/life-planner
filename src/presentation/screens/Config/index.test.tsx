import { StyleSheet } from "react-native";

import { hasText, render, screen } from "@tests";

import Config from "./";

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: jest.fn(() => ({ bottom: 0, left: 0, right: 0, top: 0 })),
}));
jest.mock("./containers", () => {
  const { View: MockView } = jest.requireActual("react-native");
  return {
    DeleteAccount: () => <MockView testID="delete-account" />,
    IntegrationsLink: () => <MockView testID="integrations-link" />,
    Language: () => <MockView testID="language" />,
    Logout: () => <MockView testID="logout" />,
    NotificationsLink: () => <MockView testID="notifications-link" />,
    Theme: () => <MockView testID="theme" />,
    Versions: () => <MockView testID="versions" />,
  };
});

it("SHOULD render the title and every config container inside one full-width card", () => {
  render(<Config />);

  expect(hasText("configurations.routeTitle")).toBe(true);
  expect(screen.getByTestId("settings-card")).toBeOnTheScreen();
  expect(screen.getByTestId("theme")).toBeOnTheScreen();
  expect(screen.getByTestId("language")).toBeOnTheScreen();
  expect(screen.getByTestId("logout")).toBeOnTheScreen();
  expect(
    StyleSheet.flatten(screen.getByTestId("settings-card").props.style).width,
  ).toBeUndefined();
});

it("SHOULD render the versions footer below the actions", () => {
  render(<Config />);

  expect(screen.getByTestId("versions")).toBeOnTheScreen();
});

it("SHOULD render Integrations right under Notifications", () => {
  render(<Config />);

  const order = screen
    .getAllByTestId(/^(notifications-link|integrations-link)$/)
    .map((node) => node.props.testID);
  expect(order).toEqual(["notifications-link", "integrations-link"]);
});

it("SHOULD render the delete account action below logout (and keep logout, theme and language)", () => {
  render(<Config />);

  const order = screen
    .getAllByTestId(/^(logout|delete-account)$/)
    .map((node) => node.props.testID);
  expect(order).toEqual(["logout", "delete-account"]);
  expect(screen.getByTestId("theme")).toBeOnTheScreen();
  expect(screen.getByTestId("language")).toBeOnTheScreen();
});

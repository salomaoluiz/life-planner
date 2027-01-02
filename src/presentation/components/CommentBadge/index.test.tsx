import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import CommentBadge from "./index";

const base = {
  accessibilityLabel: "3 comments",
  count: 3,
  onPress: jest.fn(),
  testID: "badge",
  unread: false,
};

beforeEach(() => jest.clearAllMocks());

it("SHOULD render nothing WHEN the count is 0", () => {
  render(<CommentBadge {...base} count={0} />);

  expect(screen.queryByTestId("badge")).toBeNull();
});

it("SHOULD show the count as a button with the spoken label AND press", () => {
  render(<CommentBadge {...base} />);

  const button = screen.getByTestId("badge");

  expect(button.props.accessibilityLabel).toBe("3 comments");
  expect(button.props.accessibilityRole).toBe("button");
  expect(screen.getByText("3")).toBeTruthy();

  fireEvent.press(button);

  expect(base.onPress).toHaveBeenCalledTimes(1);
});

it("SHOULD cap the count at 99+", () => {
  render(<CommentBadge {...base} count={150} />);

  expect(screen.getByText("99+")).toBeTruthy();
});

it("SHOULD fill with the accent WHEN unread AND outline it otherwise", () => {
  const { rerender } = render(<CommentBadge {...base} unread />);

  expect(
    StyleSheet.flatten(screen.getByTestId("badge-body").props.style),
  ).toEqual(
    expect.objectContaining({
      backgroundColor: lightTheme.colors.accent,
      height: 32,
    }),
  );

  rerender(<CommentBadge {...base} />);

  expect(
    StyleSheet.flatten(screen.getByTestId("badge-body").props.style),
  ).toEqual(
    expect.objectContaining({
      backgroundColor: lightTheme.colors.surface,
      borderColor: lightTheme.colors.border,
    }),
  );
});

it("SHOULD drop the icon on the chip size", () => {
  render(<CommentBadge {...base} size="chip" />);

  expect(screen.getByText("3")).toBeTruthy();
  expect(
    StyleSheet.flatten(screen.getByTestId("badge-body").props.style).height,
  ).toBe(22);
});

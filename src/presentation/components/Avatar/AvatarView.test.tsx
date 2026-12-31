import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import { Avatar } from "@components";
import { lightTheme } from "@presentation/theme/provider";

function style() {
  return StyleSheet.flatten(screen.getByTestId("avatar").props.style);
}

it.each([
  ["xs", 28],
  ["sm", 36],
  ["md", 44],
  ["lg", 48],
] as const)("SHOULD size %s to %i", (size, px) => {
  render(<Avatar name="Ana" size={size} testID="avatar" />);
  expect(style()).toEqual(
    expect.objectContaining({
      borderRadius: lightTheme.sizes.borderRadius.full,
      height: px,
      width: px,
    }),
  );
});

it("SHOULD show the first letter uppercased WHEN there is no photo", () => {
  render(<Avatar name="  ana silva" testID="avatar" />);
  expect(screen.getByTestId("avatar-initial").props.children).toBe("A");
});

it("SHOULD show a person icon WHEN the name is empty", () => {
  render(<Avatar name="  " testID="avatar" />);
  expect(screen.getByTestId("avatar-icon")).toBeTruthy();
  expect(screen.queryByTestId("avatar-initial")).toBeNull();
});

it("SHOULD show the photo and fall back to the initial WHEN it fails to load", () => {
  render(
    <Avatar name="Ana" photoUrl="https://example.com/a.png" testID="avatar" />,
  );
  const image = screen.getByTestId("avatar-image");

  expect(image.props.source).toEqual({ uri: "https://example.com/a.png" });
  fireEvent(image, "error");
  expect(screen.queryByTestId("avatar-image")).toBeNull();
  expect(screen.getByTestId("avatar-initial")).toBeTruthy();
});

it("SHOULD render the pending invite with a dashed border and envelope icon", () => {
  render(<Avatar pending testID="avatar" />);
  expect(style().borderStyle).toBe("dashed");
  expect(screen.getByTestId("avatar-icon")).toBeTruthy();
});

it("SHOULD keep the legacy sized variants", () => {
  expect(typeof Avatar.Large).toBe("function");
  expect(typeof Avatar.Regular).toBe("function");
  expect(typeof Avatar.Small).toBe("function");
});

it.each([
  [24, 11],
  [26, 11],
  [32, 12],
  [36, 13],
] as const)(
  "SHOULD draw a %i px circle with a %i/800 initial (spec 177)",
  (diameter, fontSize) => {
    render(<Avatar diameter={diameter} name="Ana" testID="avatar" />);

    expect(style()).toEqual(
      expect.objectContaining({ height: diameter, width: diameter }),
    );
    expect(
      StyleSheet.flatten(screen.getByTestId("avatar-initial").props.style),
    ).toEqual(expect.objectContaining({ fontSize, fontWeight: "800" }));
  },
);

it("SHOULD draw the neutral tone WHEN neutral is set, whatever the name (spec 178)", () => {
  render(<Avatar name="·" neutral testID="avatar" />);
  expect(style().backgroundColor).toBe(lightTheme.colors.surfaceRaised);
});

describe("solid disc (spec 183)", () => {
  it("SHOULD fill the disc with the tone colour AND draw the initial at the exact size", () => {
    render(
      <Avatar
        diameter={36}
        initialSize={14}
        name="Marina"
        solid="warning"
        testID="avatar"
      />,
    );

    expect(
      StyleSheet.flatten(screen.getByTestId("avatar").props.style),
    ).toEqual(
      expect.objectContaining({
        backgroundColor: lightTheme.colors.warning,
        height: 36,
      }),
    );
    expect(
      StyleSheet.flatten(screen.getByTestId("avatar-initial").props.style),
    ).toEqual(expect.objectContaining({ fontSize: 14 }));
  });
});

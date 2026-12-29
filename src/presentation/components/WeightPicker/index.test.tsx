import { StyleSheet, View } from "react-native";

import { fireEvent, screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import { nextWeight } from "./index";
import { setup } from "./mocks/index.mocks";

jest.mock("@utils/platform", () => ({
  ...jest.requireActual("@utils/platform"),
  isWeb: jest.fn().mockReturnValue(false),
}));

function tile(weight: number) {
  return screen.getByTestId(`weight.${weight}`);
}

it("SHOULD be a radiogroup of five radios with the checked one", () => {
  setup();

  expect(screen.getByTestId("weight").props.accessibilityRole).toBe(
    "radiogroup",
  );
  expect(screen.getByTestId("weight").props.accessibilityLabel).toBe(
    "Task weight",
  );

  [1, 2, 3, 4, 5].forEach((weight) => {
    expect(tile(weight).props.accessibilityRole).toBe("radio");
    expect(tile(weight).props.accessibilityState.checked).toBe(weight === 4);
  });
});

it("SHOULD name each radio with its number and label", () => {
  setup();

  expect(tile(5).props.accessibilityLabel).toBe("5 · Very heavy");
});

it("SHOULD call onChange with the pressed weight", () => {
  const { onChange } = setup();

  fireEvent.press(tile(2));

  expect(onChange).toHaveBeenCalledWith(2);
});

it("SHOULD NOT call onChange when disabled", () => {
  const { onChange } = setup({ disabled: true });

  fireEvent.press(tile(2));

  expect(onChange).not.toHaveBeenCalled();
});

it("SHOULD draw 64 px tiles with the label under the number", () => {
  setup({ layout: "tiles" });

  expect(StyleSheet.flatten(tile(1).props.style)).toMatchObject({
    borderRadius: 12,
    height: 64,
  });
  expect(screen.getByText("Very light")).toBeTruthy();
});

it("SHOULD draw 48 px tiles with the number only on the row layout", () => {
  setup({ layout: "row" });

  expect(StyleSheet.flatten(tile(1).props.style)).toMatchObject({
    borderRadius: 12,
    height: 48,
  });
  expect(screen.queryByText("Very light")).toBeNull();
});

it("SHOULD fill the selected tile with the accent", () => {
  setup();

  expect(StyleSheet.flatten(tile(4).props.style)).toMatchObject({
    backgroundColor: lightTheme.colors.accent,
  });
  expect(StyleSheet.flatten(tile(3).props.style)).toMatchObject({
    backgroundColor: lightTheme.colors.surface,
  });
});

describe("nextWeight", () => {
  it.each([
    [3, "ArrowRight", 4],
    [3, "ArrowDown", 4],
    [3, "ArrowLeft", 2],
    [3, "ArrowUp", 2],
    [5, "ArrowRight", 5],
    [1, "ArrowLeft", 1],
    [3, "Enter", 3],
  ])("SHOULD move %s with %s to %s", (value, key, expected) => {
    expect(nextWeight(value, key)).toBe(expected);
  });
});

describe("web keyboard", () => {
  type Listener = (event: { key: string; preventDefault: () => void }) => void;

  const platform = jest.requireMock("@utils/platform") as {
    isWeb: jest.Mock;
  };
  const viewPrototype = View.prototype as unknown as Record<string, unknown>;
  let listener: Listener | undefined;
  const removeEventListener = jest.fn();

  beforeEach(() => {
    listener = undefined;
    removeEventListener.mockClear();
    platform.isWeb.mockReturnValue(true);
    viewPrototype.addEventListener = (_type: string, next: Listener) => {
      listener = next;
    };
    viewPrototype.removeEventListener = removeEventListener;
  });

  afterEach(() => {
    platform.isWeb.mockReturnValue(false);
    delete viewPrototype.addEventListener;
    delete viewPrototype.removeEventListener;
  });

  it("SHOULD change the weight with the arrow keys AND stop the browser default", () => {
    const { onChange } = setup();
    const preventDefault = jest.fn();

    listener?.({ key: "ArrowLeft", preventDefault });

    expect(onChange).toHaveBeenCalledWith(3);
    expect(preventDefault).toHaveBeenCalled();
  });

  it("SHOULD ignore other keys, the range ends AND a disabled picker", () => {
    const { onChange } = setup({ disabled: true });

    listener?.({ key: "ArrowLeft", preventDefault: jest.fn() });

    expect(onChange).not.toHaveBeenCalled();

    const enabled = setup({ value: 5 });

    listener?.({ key: "ArrowRight", preventDefault: jest.fn() });
    listener?.({ key: "Enter", preventDefault: jest.fn() });

    expect(enabled.onChange).not.toHaveBeenCalled();
  });

  it("SHOULD remove the listener on unmount", () => {
    setup();
    screen.unmount();

    expect(removeEventListener).toHaveBeenCalledWith(
      "keydown",
      expect.any(Function),
    );
  });
});

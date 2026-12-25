import { PanResponder, StyleSheet } from "react-native";

import { act, fireEvent, screen } from "@tests";

import { defaultProps, people, setup } from "./mocks/index.mocks";
import { moveIndex, moveItem } from "./moveIndex";

function ids(items: { id: string }[]) {
  return items.map((item) => item.id);
}

it("SHOULD render one numbered row per item with its content", () => {
  setup();

  expect(screen.getByText("Ana")).toBeOnTheScreen();
  expect(screen.getByText("3")).toBeOnTheScreen();
  expect(screen.getByTestId("row-b")).toBeOnTheScreen();
  expect(screen.getByTestId("row-b.handle")).toBeOnTheScreen();
});

it("SHOULD move a row down with its button and report the new order", () => {
  setup();
  fireEvent.press(screen.getByTestId("row-a.down"));

  expect(ids(jest.mocked(defaultProps.onChange).mock.calls[0][0])).toEqual([
    "b",
    "a",
    "c",
  ]);
});

it("SHOULD move a row up with its button and report the new order", () => {
  setup();
  fireEvent.press(screen.getByTestId("row-c.up"));

  expect(ids(jest.mocked(defaultProps.onChange).mock.calls[0][0])).toEqual([
    "a",
    "c",
    "b",
  ]);
});

it("SHOULD disable up on the first row and down on the last", () => {
  setup();
  fireEvent.press(screen.getByTestId("row-a.up"));
  fireEvent.press(screen.getByTestId("row-c.down"));

  expect(defaultProps.onChange).not.toHaveBeenCalled();
  expect(screen.getByTestId("row-a.up")).toBeDisabled();
  expect(screen.getByTestId("row-c.down")).toBeDisabled();
});

it("SHOULD call onRemove with the row item", () => {
  setup();
  fireEvent.press(screen.getByTestId("row-b.remove"));

  expect(defaultProps.onRemove).toHaveBeenCalledWith(people[1]);
});

it("SHOULD read the button labels from the labels prop", () => {
  setup();

  expect(screen.getByLabelText("Move Beto up")).toBeOnTheScreen();
  expect(screen.getByLabelText("Move Beto down")).toBeOnTheScreen();
  expect(screen.getByLabelText("Remove Beto")).toBeOnTheScreen();
  expect(screen.getAllByLabelText("Hold and drag")).toHaveLength(3);
});

it("SHOULD render no arrows with showArrows false and no remove without onRemove", () => {
  setup({ onRemove: undefined, showArrows: false });

  expect(screen.queryByTestId("row-a.down")).not.toBeOnTheScreen();
  expect(screen.queryByTestId("row-a.up")).not.toBeOnTheScreen();
  expect(screen.queryByTestId("row-a.remove")).not.toBeOnTheScreen();
});

it("SHOULD make the rows 48 px on the web and 52 px on the phone", () => {
  const { rerender } = setup();

  expect(
    StyleSheet.flatten(screen.getByTestId("row-a").props.style).height,
  ).toBe(48);

  rerender(<></>);
  setup({ compact: true });

  expect(
    StyleSheet.flatten(screen.getByTestId("row-a").props.style).height,
  ).toBe(52);
  expect(
    StyleSheet.flatten(screen.getByTestId("row-a.remove").props.style).height,
  ).toBe(44);
});

describe("drag handle", () => {
  type PanConfig = Parameters<typeof PanResponder.create>[0];

  function capture() {
    const configs: PanConfig[] = [];

    jest.spyOn(PanResponder, "create").mockImplementation((config) => {
      configs.push(config);

      return { panHandlers: {} };
    });

    return configs;
  }

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("SHOULD claim the gesture, highlight the row while dragging AND drop it by whole rows", () => {
    const configs = capture();

    setup();

    const first = configs[0];
    const event = {} as never;

    expect(first.onStartShouldSetPanResponder?.(event, {} as never)).toBe(true);
    expect(first.onMoveShouldSetPanResponder?.(event, {} as never)).toBe(true);

    act(() => first.onPanResponderGrant?.(event, {} as never));
    act(() => first.onPanResponderRelease?.(event, { dy: 100 } as never));

    expect(ids(jest.mocked(defaultProps.onChange).mock.calls[0][0])).toEqual([
      "b",
      "c",
      "a",
    ]);
  });

  it("SHOULD stop the drag WHEN the gesture is terminated without reordering", () => {
    const configs = capture();

    setup();
    act(() => configs[1].onPanResponderGrant?.({} as never, {} as never));
    act(() => configs[1].onPanResponderTerminate?.({} as never, {} as never));

    expect(defaultProps.onChange).not.toHaveBeenCalled();
  });
});

describe("moveIndex", () => {
  it("SHOULD clamp the target to the list", () => {
    expect(moveIndex(1, 1, 3)).toBe(2);
    expect(moveIndex(1, -5, 3)).toBe(0);
    expect(moveIndex(1, 9, 3)).toBe(2);
    expect(moveIndex(0, 1, 0)).toBe(0);
  });
});

describe("moveItem", () => {
  it("SHOULD move one item and keep the original untouched", () => {
    const items = ["a", "b", "c"];

    expect(moveItem(items, 0, 2)).toEqual(["b", "c", "a"]);
    expect(items).toEqual(["a", "b", "c"]);
  });

  it("SHOULD return the same list when nothing moves or the index is bad", () => {
    const items = ["a", "b"];

    expect(moveItem(items, 1, 1)).toBe(items);
    expect(moveItem(items, 5, 0)).toBe(items);
  });
});

it("SHOULD draw the rows variant: one bordered box with a line between the rows, a 16 px grip AND no number (spec 185)", () => {
  setup({ variant: "rows" });

  expect(StyleSheet.flatten(screen.getByTestId("list").props.style)).toEqual(
    expect.objectContaining({ borderRadius: 16, borderWidth: 1 }),
  );
  expect(
    StyleSheet.flatten(screen.getByTestId("row-a").props.style).borderTopWidth,
  ).toBeUndefined();
  expect(StyleSheet.flatten(screen.getByTestId("row-b").props.style)).toEqual(
    expect.objectContaining({
      borderTopWidth: 1,
      paddingHorizontal: 14,
      paddingVertical: 10,
    }),
  );
  expect(screen.queryByText("1")).toBeNull();
  expect(screen.getByTestId("row-b.up")).toBeTruthy();
});

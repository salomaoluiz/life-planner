import { StyleSheet, View } from "react-native";

import { act, fireEvent, render, screen } from "@tests";

import ExpenseRow, { ExpenseRowProps } from "./index";

function setup(props: Partial<ExpenseRowProps> = {}) {
  const onUnlink = jest.fn();
  render(
    <ExpenseRow
      amount="R$ 280,00"
      date="03 dec"
      description="Vet clinic"
      meta="Pet health › Vet · Bank account"
      onUnlink={onUnlink}
      plannedLabel="planned"
      task="Yearly vaccine"
      testID="row"
      unlinkLabel="Unlink"
      {...props}
    />,
  );

  return onUnlink;
}

function style(id: string) {
  return StyleSheet.flatten(screen.getByTestId(id).props.style);
}

function textStyle(text: string) {
  return StyleSheet.flatten(screen.getByText(text).props.style);
}

function touchEvent(x: number) {
  const touch = {
    currentPageX: x,
    currentPageY: 0,
    currentTimeStamp: 1,
    previousPageX: 0,
    previousPageY: 0,
    previousTimeStamp: 1,
    startPageX: 0,
    startPageY: 0,
    startTimeStamp: 1,
    touchActive: true,
  };

  return {
    nativeEvent: {},
    touchHistory: {
      indexOfSingleActiveTouch: 0,
      mostRecentTimeStamp: 1,
      numberActiveTouches: 1,
      touchBank: [touch],
    },
  };
}

it("SHOULD draw the wide row with padding 12x18, gap 12 AND a line above WHEN not first (spec 187)", () => {
  setup();

  expect(screen.getByTestId("row").props.style).toEqual(
    expect.objectContaining({ borderTopWidth: 1 }),
  );
  expect(style("row.content")).toEqual(
    expect.objectContaining({
      gap: 12,
      paddingHorizontal: 18,
      paddingVertical: 12,
    }),
  );
});

it("SHOULD draw no line WHEN first", () => {
  setup({ first: true });

  expect(style("row").borderTopWidth).toBe(0);
});

it("SHOULD draw the date 12/800, the description 14/800, the meta 12/600 AND the amount 14/800 on the right", () => {
  setup();

  expect(textStyle("03 dec")).toEqual(
    expect.objectContaining({ fontSize: 12, fontWeight: "800" }),
  );
  expect(textStyle("Vet clinic")).toEqual(
    expect.objectContaining({ fontSize: 14, fontWeight: "800" }),
  );
  expect(textStyle("Pet health › Vet · Bank account")).toEqual(
    expect.objectContaining({ fontSize: 12, fontWeight: "600" }),
  );
  expect(textStyle("R$ 280,00")).toEqual(
    expect.objectContaining({
      color: "#151922",
      fontSize: 14,
      fontWeight: "800",
      textAlign: "right",
    }),
  );
});

it("SHOULD draw the task chip 26 px high with radius 13 AND padding 0x10", () => {
  setup();

  expect(style("row.task")).toEqual(
    expect.objectContaining({
      backgroundColor: "#EEF0F4",
      borderRadius: 13,
      height: 26,
      paddingHorizontal: 10,
    }),
  );
  expect(textStyle("Yearly vaccine")).toEqual(
    expect.objectContaining({ fontSize: 12, fontWeight: "800" }),
  );
});

it("SHOULD grey the amount AND show the planned badge WHEN planned", () => {
  setup({ planned: true });

  expect(textStyle("R$ 280,00").color).toBe("#8A93A6");
  expect(screen.getByText("planned")).toBeTruthy();
  expect(screen.getByTestId("row.planned")).toBeTruthy();
});

it("SHOULD draw the unlink button 40x40 with radius 10, a line, a label AND an id that is also its nativeID", () => {
  const onUnlink = setup();
  const button = screen.getByTestId("row.unlink");

  expect(StyleSheet.flatten(button.props.style)).toEqual(
    expect.objectContaining({
      borderRadius: 10,
      borderWidth: 1,
      height: 40,
      width: 40,
    }),
  );
  expect(button.props.accessibilityLabel).toBe("Unlink");
  expect(button.props.nativeID).toBe("row.unlink");
  fireEvent.press(button);
  expect(onUnlink).toHaveBeenCalledTimes(1);
});

it("SHOULD draw no unlink button WHEN the row cannot be removed", () => {
  setup({ onUnlink: undefined });

  expect(screen.queryByTestId("row.unlink")).toBeNull();
});

it("SHOULD draw the menu button next to it WHEN a menu is given", () => {
  const onMenu = jest.fn();
  setup({ menuLabel: "Expense actions", onMenu });

  fireEvent.press(screen.getByTestId("row.menu"));

  expect(onMenu).toHaveBeenCalledTimes(1);
});

it("SHOULD stack the compact row with padding 11x12, gap 10, a 11/600 meta AND the compact meta text", () => {
  setup({ compactMeta: "03 dec · Yearly vaccine", size: "compact" });

  expect(textStyle("03 dec · Yearly vaccine")).toEqual(
    expect.objectContaining({ fontSize: 11, fontWeight: "600" }),
  );
  expect(screen.queryByText("03 dec")).toBeNull();
  expect(style("row.content")).toEqual(
    expect.objectContaining({
      gap: 10,
      paddingHorizontal: 12,
      paddingVertical: 11,
    }),
  );
  expect(screen.queryByTestId("row.unlink")).toBeNull();
});

it("SHOULD reveal the unlink action on a swipe left AND hide it on a swipe right WHEN compact", () => {
  const onUnlink = setup({ size: "compact" });
  const content = screen.getByTestId("row.content");

  function swipe(x: number) {
    act(() => {
      content.props.onResponderGrant(touchEvent(0));
      content.props.onResponderMove(touchEvent(x));
      content.props.onResponderRelease(touchEvent(x));
    });
  }

  swipe(-10);
  expect(screen.queryByTestId("row.unlink")).toBeNull();
  swipe(-80);
  fireEvent.press(screen.getByTestId("row.unlink"));
  expect(onUnlink).toHaveBeenCalledTimes(1);
  swipe(80);
  expect(screen.queryByTestId("row.unlink")).toBeNull();
});

it("SHOULD hand the menu button to menuWrap WHEN given, so a menu can anchor to it (spec 187)", () => {
  const onMenu = jest.fn();
  setup({
    menuLabel: "Expense actions",
    menuWrap: (button) => <View testID="anchor">{button}</View>,
    onMenu,
  });

  fireEvent.press(screen.getByTestId("row.menu"));

  expect(screen.getByTestId("anchor")).toBeTruthy();
  expect(onMenu).toHaveBeenCalledTimes(1);
});

it("SHOULD run the unlink action WHEN the compact row gets the accessibility action", () => {
  const onUnlink = setup({ size: "compact" });
  const root = screen.getByTestId("row");

  expect(root.props.accessibilityActions).toEqual([
    { label: "Unlink", name: "activate" },
  ]);
  act(() => {
    root.props.onAccessibilityAction();
  });

  expect(onUnlink).toHaveBeenCalledTimes(1);
});

it("SHOULD offer no accessibility action AND ignore the gesture WHEN the compact row cannot be unlinked", () => {
  setup({ onUnlink: undefined, size: "compact" });

  expect(screen.getByTestId("row").props.accessibilityActions).toBeUndefined();
  act(() => {
    screen.getByTestId("row").props.onAccessibilityAction();
  });
  expect(
    screen
      .getByTestId("row.content")
      .props.onMoveShouldSetResponder(touchEvent(-80)),
  ).toBe(false);
});

it("SHOULD claim a horizontal move WHEN the compact row can be unlinked", () => {
  setup({ size: "compact" });
  const content = screen.getByTestId("row.content");
  const event = touchEvent(-80);

  event.touchHistory.mostRecentTimeStamp = 2;
  content.props.onMoveShouldSetResponderCapture(event);

  expect(content.props.onMoveShouldSetResponder(event)).toBe(true);
});

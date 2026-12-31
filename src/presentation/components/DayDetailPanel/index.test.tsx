import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import DayDetailPanel from "./index";

function setup(variant: "card" | "sheet", extra = {}) {
  const onUndo = jest.fn();
  const onClose = jest.fn();

  render(
    <DayDetailPanel
      actions={[
        { kind: "outline", label: "Undo", onPress: onUndo, testID: "undo" },
        ...(variant === "sheet"
          ? [
              {
                kind: "ink" as const,
                label: "Close",
                onPress: onClose,
                testID: "close",
              },
            ]
          : []),
      ]}
      doer={{ initial: "Y", name: "You" }}
      inPlaceOf="in place of Pedro"
      kicker="Mon Dec 21 2026"
      lines={["Done by You", "Marked Mon Dec 21 at 20:42 by You"]}
      note="Within the 7-day window"
      testID="panel"
      title="Done"
      titleTone="income"
      variant={variant}
      {...extra}
    />,
  );

  return { onClose, onUndo };
}

it("SHOULD draw the card with the date, the title, the main line with the place of, the quiet line AND the hint next to Undo", () => {
  const { onUndo } = setup("card");

  expect(screen.getByText("Mon Dec 21 2026")).toBeTruthy();
  expect(screen.getByText("Done")).toBeTruthy();
  expect(screen.getByText("Done by You in place of Pedro")).toBeTruthy();
  expect(screen.getByText("Within the 7-day window")).toBeTruthy();
  expect(StyleSheet.flatten(screen.getByTestId("undo").props.style)).toEqual(
    expect.objectContaining({
      borderRadius: 12,
      borderWidth: 1,
      height: 44,
      paddingHorizontal: 14,
    }),
  );

  fireEvent.press(screen.getByTestId("undo"));

  expect(onUndo).toHaveBeenCalledTimes(1);
});

it("SHOULD draw the sheet with the 22 px title, the info card AND two 48 px buttons that share the row", () => {
  const { onClose } = setup("sheet");

  expect(screen.getByText("Done by You")).toBeTruthy();
  expect(screen.getByText("in place of Pedro")).toBeTruthy();
  expect(
    StyleSheet.flatten(screen.getByTestId("panel-title").props.style),
  ).toEqual(expect.objectContaining({ fontSize: 22 }));
  expect(StyleSheet.flatten(screen.getByTestId("close").props.style)).toEqual(
    expect.objectContaining({ flex: 1, height: 48 }),
  );

  fireEvent.press(screen.getByTestId("close"));

  expect(onClose).toHaveBeenCalledTimes(1);
});

it("SHOULD draw no action row on the card WHEN there are no actions", () => {
  render(
    <DayDetailPanel
      actions={[]}
      kicker="k"
      lines={["Nobody marked it"]}
      title="Missed"
      titleTone="expense"
      variant="card"
    />,
  );

  expect(screen.queryByText("Undo")).toBeNull();
});

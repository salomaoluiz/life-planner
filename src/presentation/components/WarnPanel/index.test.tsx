import { StyleSheet, Text } from "react-native";

import { render, screen } from "@tests";

import WarnPanel from "./index";

function style() {
  return StyleSheet.flatten(screen.getByTestId("panel").props.style);
}

it("SHOULD draw the confirm panel with the amber fill, a 1 px line, radius 14 AND padding 14x16 (spec 186)", () => {
  render(
    <WarnPanel
      body="Ana and Bo stop taking it out."
      testID="panel"
      title="2 routine tasks use this item"
      tone="confirm"
    />,
  );

  expect(style()).toEqual(
    expect.objectContaining({
      backgroundColor: "#FFFAEB",
      borderColor: "#FEDF89",
      borderRadius: 14,
      borderWidth: 1,
      gap: 4,
      paddingHorizontal: 16,
      paddingVertical: 14,
    }),
  );
  expect(
    StyleSheet.flatten(
      screen.getByText("2 routine tasks use this item").props.style,
    ),
  ).toEqual(
    expect.objectContaining({
      color: "#7A2E0E",
      fontSize: 14,
      fontWeight: "800",
    }),
  );
  expect(screen.getByTestId("panel-body")).toBeTruthy();
  expect(screen.getByTestId("panel").props.nativeID).toBe("panel");
});

it("SHOULD draw the row panel with the orange line, radius 14, padding 12x14 AND its children", () => {
  render(
    <WarnPanel testID="panel" tone="row">
      <Text>child</Text>
    </WarnPanel>,
  );

  expect(style()).toEqual(
    expect.objectContaining({
      backgroundColor: "#FFFAEB",
      borderColor: "#F79009",
      borderRadius: 14,
      gap: 8,
      paddingHorizontal: 14,
      paddingVertical: 12,
    }),
  );
  expect(screen.getByText("child")).toBeTruthy();
});

it("SHOULD draw the note tone with the Low stock fill, radius 12 AND padding 10x12 (spec 186)", () => {
  render(
    <WarnPanel
      body="By the routines it runs out in ~3 days (27 Dec)."
      testID="panel"
      tone="note"
    />,
  );

  expect(style()).toEqual(
    expect.objectContaining({
      backgroundColor: "#FEF0C7",
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 10,
    }),
  );
  expect(
    StyleSheet.flatten(screen.getByTestId("panel-body").props.style),
  ).toEqual(expect.objectContaining({ color: "#7A2E0E", fontSize: 13 }));
});

it("SHOULD list a line per entry with its own id (spec 186)", () => {
  render(
    <WarnPanel
      lines={[
        { testID: "line-a", text: "Feed the dog stops using Dog food" },
        { testID: "line-b", text: "Walk stops using Leash" },
      ]}
      testID="panel"
      title="2 tasks stopped using a stock item"
      tone="confirm"
    />,
  );

  expect(screen.getByTestId("line-a")).toBeOnTheScreen();
  expect(screen.getByTestId("line-b")).toBeOnTheScreen();
});

it("SHOULD draw the amber note with the orange fill, a 1 px line, radius 12, padding 12 AND a 12/600 body (spec 187)", () => {
  render(
    <WarnPanel
      body="Installments are linked whole."
      testID="panel"
      tone="amber"
    />,
  );

  expect(style()).toEqual(
    expect.objectContaining({
      backgroundColor: "#FFF7ED",
      borderColor: "#FED7AA",
      borderRadius: 12,
      borderWidth: 1,
      padding: 12,
    }),
  );
  expect(
    StyleSheet.flatten(
      screen.getByText("Installments are linked whole.").props.style,
    ),
  ).toEqual(
    expect.objectContaining({
      color: "#7C2D12",
      fontSize: 12,
      fontWeight: "600",
      lineHeight: 18,
    }),
  );
});

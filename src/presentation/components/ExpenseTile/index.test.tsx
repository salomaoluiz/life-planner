import { StyleSheet } from "react-native";

import { render, screen } from "@tests";

import ExpenseTile from "./index";

function style(id = "tile") {
  return StyleSheet.flatten(screen.getByTestId(id).props.style);
}

function textStyle(text: string) {
  return StyleSheet.flatten(screen.getByText(text).props.style);
}

it("SHOULD draw the default tile with radius 16, padding 16x18, gap 4 AND the 12/800, 24/800, 12/600 texts (spec 187)", () => {
  render(
    <ExpenseTile
      label="December"
      sub="3 expenses"
      testID="tile"
      value="R$ 10"
    />,
  );

  expect(style()).toEqual(
    expect.objectContaining({
      backgroundColor: "#FFFFFF",
      borderRadius: 16,
      borderWidth: 1,
      gap: 4,
      paddingHorizontal: 18,
      paddingVertical: 16,
    }),
  );
  expect(textStyle("December")).toEqual(
    expect.objectContaining({ fontSize: 12, fontWeight: "800" }),
  );
  expect(textStyle("R$ 10")).toEqual(
    expect.objectContaining({ fontSize: 24, fontWeight: "800" }),
  );
  expect(textStyle("3 expenses")).toEqual(
    expect.objectContaining({ fontSize: 12, fontWeight: "600" }),
  );
});

it("SHOULD draw the compact tile with radius 14, padding 12 AND the 11/800 label with an 18/800 value", () => {
  render(
    <ExpenseTile label="12 months" size="compact" testID="tile" value="R$ 5" />,
  );

  expect(style()).toEqual(
    expect.objectContaining({
      borderRadius: 14,
      paddingHorizontal: 12,
      paddingVertical: 12,
    }),
  );
  expect(textStyle("12 months")).toEqual(
    expect.objectContaining({ fontSize: 11, fontWeight: "800" }),
  );
  expect(textStyle("R$ 5")).toEqual(
    expect.objectContaining({ fontSize: 18, fontWeight: "800" }),
  );
});

it("SHOULD grey the value WHEN planned", () => {
  render(
    <ExpenseTile
      label="Planned"
      testID="tile"
      value="R$ 9"
      variant="planned"
    />,
  );

  expect(textStyle("R$ 9")).toEqual(
    expect.objectContaining({ color: "#5B6475" }),
  );
});

it("SHOULD draw the violet pair WHEN stock", () => {
  render(
    <ExpenseTile
      label="Stock"
      sub="outside the total"
      testID="tile"
      value="R$ 62"
      variant="stock"
    />,
  );

  expect(style()).toEqual(
    expect.objectContaining({
      backgroundColor: "#F6F1FF",
      borderColor: "#E2D6FB",
    }),
  );
  expect(textStyle("Stock").color).toBe("#4C1D95");
  expect(textStyle("outside the total").color).toBe("#5B21B6");
});

it("SHOULD draw the stock row with padding 10x12, a 12/800 label, a 14/800 value AND no sub WHEN layout row", () => {
  render(
    <ExpenseTile
      label="Stock"
      layout="row"
      size="compact"
      sub="hidden"
      testID="tile"
      value="R$ 62"
      variant="stock"
    />,
  );

  expect(style()).toEqual(
    expect.objectContaining({
      flexDirection: "row",
      justifyContent: "space-between",
      paddingHorizontal: 12,
      paddingVertical: 10,
    }),
  );
  expect(textStyle("Stock").fontSize).toBe(12);
  expect(textStyle("R$ 62").fontSize).toBe(14);
  expect(screen.queryByText("hidden")).toBeNull();
});

it("SHOULD put the value id on the number AND set nativeID to the tile id", () => {
  render(<ExpenseTile label="December" testID="tile" value="R$ 10" />);

  expect(screen.getByTestId("tile.value").props.children).toBe("R$ 10");
  expect(screen.getByTestId("tile").props.nativeID).toBe("tile");
});

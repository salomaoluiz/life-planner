import { StyleSheet } from "react-native";

import { render, screen } from "@tests";

import MonthBars from "./index";

const items = [
  {
    accessibilityLabel: "Nov: R$ 10",
    label: "nov",
    percent: 50,
    testID: "m-11",
  },
  {
    accessibilityLabel: "Dec: R$ 20",
    current: true,
    label: "dec",
    percent: 100,
    testID: "m-12",
  },
  { accessibilityLabel: "Oct: R$ 0", label: "oct", percent: 0, testID: "m-10" },
];

function bar(id: string) {
  return StyleSheet.flatten(screen.getByTestId(`${id}.bar`).props.style);
}

it("SHOULD draw a 110 px chart with a gap of 6 AND columns that fill an equal share with a gap of 4 (spec 187)", () => {
  render(<MonthBars items={items} testID="months" />);

  expect(StyleSheet.flatten(screen.getByTestId("months").props.style)).toEqual(
    expect.objectContaining({ gap: 6, height: 110 }),
  );
  expect(StyleSheet.flatten(screen.getByTestId("m-11").props.style)).toEqual(
    expect.objectContaining({ flex: 1, gap: 4 }),
  );
});

it("SHOULD draw the bars with radius 4 4 0 0, the soft color AND the accent for the current month", () => {
  render(<MonthBars items={items} testID="months" />);

  expect(bar("m-11")).toEqual(
    expect.objectContaining({
      backgroundColor: "#C7CBF3",
      borderTopLeftRadius: 4,
      borderTopRightRadius: 4,
      width: "100%",
    }),
  );
  expect(bar("m-12").backgroundColor).toBe("#3F4AC0");
  expect(bar("m-12").height).toBeGreaterThan(bar("m-11").height as number);
  expect(bar("m-10").height).toBe(0);
});

it("SHOULD draw the 11/700 label AND speak the value of every column with its nativeID", () => {
  render(<MonthBars items={items} testID="months" />);

  expect(StyleSheet.flatten(screen.getByText("dec").props.style)).toEqual(
    expect.objectContaining({ fontSize: 11, fontWeight: "700" }),
  );
  expect(screen.getByTestId("m-12").props.accessibilityLabel).toBe(
    "Dec: R$ 20",
  );
  expect(screen.getByTestId("m-12").props.nativeID).toBe("m-12");
  expect(screen.getByTestId("months").props.nativeID).toBe("months");
});

import { StyleSheet } from "react-native";

import { render, screen } from "@tests";

import TaskBars from "./index";

const items = [
  {
    label: "Yearly vaccine",
    percent: 100,
    testID: "bar-1",
    value: "R$ 1.480,00",
  },
  { label: "Bath", percent: 50, testID: "bar-2", value: "R$ 747,40" },
];

it("SHOULD draw a 13/700 label, a 13/800 value, an 8 px track with radius 4 AND the accent fill (spec 187)", () => {
  render(<TaskBars items={items} testID="bars" />);

  expect(
    StyleSheet.flatten(screen.getByText("Yearly vaccine").props.style),
  ).toEqual(expect.objectContaining({ fontSize: 13, fontWeight: "700" }));
  expect(
    StyleSheet.flatten(screen.getByText("R$ 1.480,00").props.style),
  ).toEqual(expect.objectContaining({ fontSize: 13, fontWeight: "800" }));

  expect(
    StyleSheet.flatten(screen.getByTestId("bar-2.track").props.style),
  ).toEqual(
    expect.objectContaining({
      backgroundColor: "#EEF0F4",
      borderRadius: 4,
      height: 8,
    }),
  );
});

it("SHOULD size each fill by its percent AND clamp it", () => {
  render(
    <TaskBars
      items={[
        { label: "A", percent: 150, testID: "a", value: "1" },
        { label: "B", percent: 50, testID: "b", value: "2" },
      ]}
    />,
  );

  function fill(id: string) {
    return StyleSheet.flatten(screen.getByTestId(`${id}.fill`).props.style);
  }

  expect(fill("a")).toEqual(
    expect.objectContaining({ backgroundColor: "#3F4AC0", width: "100%" }),
  );
  expect(fill("b").width).toBe("50%");
});

it("SHOULD keep the values readable AND set nativeID to the ids", () => {
  render(<TaskBars items={items} testID="bars" />);

  expect(screen.getByText("R$ 747,40")).toBeTruthy();
  expect(screen.getByTestId("bars").props.nativeID).toBe("bars");
  expect(screen.getByTestId("bar-1").props.nativeID).toBe("bar-1");
});

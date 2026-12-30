import { Text as RNText, StyleSheet, View } from "react-native";

import { render, screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import WeekGrid, { WeekGridProps } from "./index";

const props: WeekGridProps = {
  columns: [
    { id: "mon", label: "mon 21", sub: "1/2 done", testID: "col.mon" },
    {
      highlight: true,
      id: "tue",
      label: "tue 22 · today",
      sub: "0/1 done",
      testID: "col.tue",
    },
  ],
  header: { first: "Person", last: "Week" },
  rows: [
    {
      band: <RNText>band goal</RNText>,
      cells: [
        { content: <RNText>cell mon</RNText>, testID: "cell.a.mon" },
        { content: <RNText>cell tue</RNText>, testID: "cell.a.tue" },
      ],
      end: <RNText>2/3</RNText>,
      first: <RNText>Alex</RNText>,
      id: "a",
      testID: "row.a",
    },
    {
      cells: [{ content: null }, { content: null }],
      end: <RNText>0/0</RNText>,
      first: <RNText>Sam</RNText>,
      id: "b",
      testID: "row.b",
    },
  ],
  testID: "grid",
};

function flat(testID: string) {
  return StyleSheet.flatten(screen.getByTestId(testID).props.style);
}

function withRole(role: string) {
  return screen
    .UNSAFE_getAllByType(View)
    .filter((node) => node.props.role === role);
}

it("SHOULD render the headers, the people, the cells, the band AND the totals", () => {
  render(<WeekGrid {...props} />);

  ["Person", "Week", "mon 21", "1/2 done", "Alex", "Sam", "2/3", "band goal"]
    .map((text) => screen.getByText(text))
    .forEach((node) => expect(node).toBeTruthy());
  expect(screen.getByTestId("row.a")).toBeTruthy();
  expect(screen.getByTestId("cell.a.mon")).toBeTruthy();
});

it("SHOULD use table semantics for the grid, its rows AND its headers", () => {
  render(<WeekGrid {...props} />);

  expect(withRole("table")).toHaveLength(1);
  expect(withRole("row").length).toBe(3);
  expect(withRole("columnheader")).toHaveLength(4);
  expect(withRole("rowheader")).toHaveLength(2);
});

it("SHOULD fill the header of the highlighted column AND tint its cells", () => {
  render(<WeekGrid {...props} />);

  expect(flat("col.tue").backgroundColor).toBe(lightTheme.colors.accent);
  expect(flat("col.mon").backgroundColor).toBe(lightTheme.colors.background);
  expect(flat("col.mon")).toEqual(
    expect.objectContaining({ borderRadius: 12, paddingHorizontal: 10 }),
  );
  expect(flat("cell.a.tue").backgroundColor).toBe(lightTheme.colors.accentSoft);
  expect(flat("cell.a.mon")).toEqual(
    expect.objectContaining({ borderRadius: 12, minHeight: 44, padding: 4 }),
  );
});

it("SHOULD be a white card of radius 18 with padding 8", () => {
  render(<WeekGrid {...props} />);

  const card = withRole("table")[0];

  expect(StyleSheet.flatten(card.props.style)).toEqual(
    expect.objectContaining({
      backgroundColor: lightTheme.colors.surface,
      borderRadius: 18,
      padding: 8,
    }),
  );
});

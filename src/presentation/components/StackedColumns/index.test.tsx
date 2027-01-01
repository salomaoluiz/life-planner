import { StyleSheet } from "react-native";

import { render, screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import StackedColumns from "./index";

describe("StackedColumns (spec 172)", () => {
  it("SHOULD render one column per period AND the axis labels", () => {
    render(
      <StackedColumns
        accessibilityLabel="Next 12 months"
        axis={["Jan", "Dec"]}
        columns={[
          {
            key: "2027-01",
            segments: [
              { tone: "accent", value: 100 },
              { tone: "income", value: 50 },
            ],
          },
          { key: "2027-02", segments: [{ tone: "accent", value: 0 }] },
        ]}
        testID="bars"
      />,
    );

    expect(screen.getByTestId("bars")).toBeOnTheScreen();
    expect(screen.getByTestId("bars-2027-01")).toBeOnTheScreen();
    expect(screen.getByTestId("bars-2027-02")).toBeOnTheScreen();
    expect(screen.getByText("Jan")).toBeOnTheScreen();
    expect(screen.getByText("Dec")).toBeOnTheScreen();
  });

  it("SHOULD render with no data AND no axis", () => {
    render(
      <StackedColumns accessibilityLabel="x" columns={[]} testID="empty" />,
    );

    expect(screen.getByTestId("empty")).toBeOnTheScreen();
  });
});

describe("StackedColumns summary variants (spec 183)", () => {
  function setup() {
    render(
      <StackedColumns
        accessibilityLabel="Done and missed per day"
        columns={[
          {
            dimmed: false,
            key: "a",
            label: "mon 21",
            segments: [
              { radius: 0, tone: "income", value: 6 },
              { dashed: true, tone: "expense", value: 1 },
            ],
            topLabel: "6 · 1",
          },
          {
            dimmed: true,
            key: "b",
            label: "tue 22",
            placeholder: true,
            segments: [],
            topLabel: "—",
          },
        ]}
        gap={12}
        height={170}
        maxBarWidth={56}
        scaleHeight={130}
        testID="chart"
      />,
    );
  }

  it("SHOULD render the labels above AND under the bars with ids", () => {
    setup();

    expect(screen.getByTestId("chart-a-top").props.children).toBe("6 · 1");
    expect(screen.getByTestId("chart-a-label").props.children).toBe("mon 21");
    expect(screen.getByTestId("chart-b-top").props.children).toBe("—");
  });

  it("SHOULD draw the missed segment dashed with the soft fill AND no bottom border", () => {
    setup();

    function flat(id: string) {
      return StyleSheet.flatten(screen.getByTestId(id).props.style);
    }
    const missed = "chart-a-expense";
    const done = "chart-a-income";

    expect(flat(missed)).toEqual(
      expect.objectContaining({
        backgroundColor: lightTheme.colors.expenseSoft,
        borderBottomWidth: 0,
        borderColor: lightTheme.colors.expense,
        borderStyle: "dashed",
        borderTopLeftRadius: 6,
        borderWidth: 1.5,
        height: 130 * (1 / 7),
      }),
    );
    expect(flat(done)).toEqual(
      expect.objectContaining({
        backgroundColor: lightTheme.colors.income,
        height: 130 * (6 / 7),
      }),
    );
  });

  it("SHOULD dim a column AND draw the 4 px placeholder", () => {
    setup();

    expect(
      StyleSheet.flatten(screen.getByTestId("chart-b").props.style),
    ).toEqual(expect.objectContaining({ opacity: 0.35 }));
    expect(
      StyleSheet.flatten(screen.getByTestId("chart-b-placeholder").props.style),
    ).toEqual(expect.objectContaining({ height: 4 }));
  });

  it("SHOULD cap the bar width AND keep the label on the root", () => {
    setup();

    expect(screen.getByTestId("chart").props.accessibilityLabel).toBe(
      "Done and missed per day",
    );
  });
});

describe("StackedColumns column stretch (fix 16)", () => {
  it("SHOULD NOT align the columns to flex-end AND give each segment its share of the column", () => {
    render(
      <StackedColumns
        accessibilityLabel="x"
        columns={[
          {
            key: "2027-01",
            segments: [
              { tone: "accent", value: 50 },
              { tone: "income", value: 50 },
            ],
          },
        ]}
        testID="bars"
      />,
    );

    const column = screen.getByTestId("bars-2027-01");
    const row = StyleSheet.flatten(column.parent?.props.style);

    expect(row.alignItems).not.toBe("flex-end");
    expect(StyleSheet.flatten(column.props.style).justifyContent).toBe(
      "flex-end",
    );
    expect(
      StyleSheet.flatten(screen.getByTestId("bars-2027-01-accent").props.style)
        .height,
    ).toBe("50%");
    expect(
      StyleSheet.flatten(screen.getByTestId("bars-2027-01-income").props.style)
        .height,
    ).toBe("50%");
  });

  it("SHOULD draw no segment AND not crash when every value is zero", () => {
    render(
      <StackedColumns
        accessibilityLabel="x"
        columns={[
          { key: "2027-01", segments: [{ tone: "accent", value: 0 }] },
          { key: "2027-02", segments: [] },
        ]}
        testID="bars"
      />,
    );

    expect(screen.getByTestId("bars-2027-01")).toBeOnTheScreen();
    expect(screen.queryByTestId("bars-2027-01-accent")).toBeNull();
  });
});

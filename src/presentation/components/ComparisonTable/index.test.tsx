import { screen } from "@testing-library/react-native";

import { render } from "@tests";

import ComparisonTable from "./index";

const columns = [
  { id: "a", subtitle: "Done", title: "Portugal" },
  {
    id: "b",
    subtitle: "partial",
    subtitleTone: "income" as const,
    title: "Japan",
  },
];

it("SHOULD draw the header, the rows AND the marks with an accessible label", () => {
  render(
    <ComparisonTable
      accessibilityLabel="Comparison"
      columns={columns}
      labelHeader="Metric"
      rows={[
        {
          cells: [
            {
              accessibilityLabel: "R$ 10 highest",
              mark: "highest",
              testID: "c-a",
              text: "10",
            },
            {
              accessibilityLabel: "R$ 2 lowest",
              mark: "lowest",
              testID: "c-b",
              text: "2",
            },
          ],
          id: "total",
          label: "Total",
        },
        {
          cells: [{ subtext: "5/day", text: "7" }, { text: "—" }],
          id: "food",
          label: "Food",
          muted: true,
          separated: true,
        },
      ]}
      testID="table"
    />,
  );

  expect(screen.getByLabelText("Comparison")).toBeOnTheScreen();
  expect(screen.getByText("Portugal")).toBeOnTheScreen();
  expect(screen.getByText("partial")).toBeOnTheScreen();
  expect(screen.getByLabelText("R$ 10 highest")).toBeOnTheScreen();
  expect(screen.getByTestId("c-b").props.accessibilityLabel).toBe(
    "R$ 2 lowest",
  );
  expect(screen.getByText("5/day")).toBeOnTheScreen();
  expect(screen.getByText("—")).toBeOnTheScreen();
});

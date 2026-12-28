import { render, screen } from "@tests";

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

import { render, screen } from "@tests";

import MonthStrip from "./index";

describe("MonthStrip (spec 172)", () => {
  it("SHOULD render one pill per month", () => {
    render(<MonthStrip color="#5B82C4" count={12} testID="strip" />);

    expect(
      screen.getByTestId("strip", { includeHiddenElements: true }).children,
    ).toHaveLength(12);
  });

  it("SHOULD render no pill for a negative count", () => {
    render(<MonthStrip color="#5B82C4" count={-1} testID="strip" />);

    expect(
      screen.getByTestId("strip", { includeHiddenElements: true }).children,
    ).toHaveLength(0);
  });
});

import { render, screen } from "@tests";

import PercentRing from "./index";

it("SHOULD show the rounded percent", () => {
  render(<PercentRing percent={62.5} testID="ring" tone="accent" />);

  expect(
    screen.getByText("63%", { includeHiddenElements: true }),
  ).toBeOnTheScreen();
});

it.each(["accent", "income", "warning"] as const)(
  "SHOULD draw the %s tone",
  (tone) => {
    render(<PercentRing percent={100} testID="ring" tone={tone} />);

    expect(
      screen.getByTestId("ring", { includeHiddenElements: true }),
    ).toBeOnTheScreen();
  },
);

import { render, screen } from "@tests";

import DateChip from "./index";

it("SHOULD show the date AND speak the label WHEN given", () => {
  render(
    <DateChip
      accessibilityLabel="Day: Mon"
      label="Mon, Dec 21"
      testID="chip"
    />,
  );

  expect(screen.getByText("Mon, Dec 21")).toBeOnTheScreen();
  expect(screen.getByLabelText("Day: Mon")).toBeOnTheScreen();
});

it("SHOULD NOT be a focus stop without a label", () => {
  render(<DateChip label="Mon" testID="chip" />);

  expect(screen.getByTestId("chip").props.accessible).toBe(false);
});

import { render, screen } from "@tests";

import ExpensePlanChip from "./index";

it("SHOULD show the planned value of an active plan", () => {
  render(
    <ExpensePlanChip
      plan={{ currency: "BRL", status: "ACTIVE", value: 35000 }}
      testID="chip"
    />,
  );

  expect(screen.getByTestId("chip")).toBeOnTheScreen();
  expect(screen.getByText(/350/)).toBeOnTheScreen();
});

it.each([
  [null],
  [undefined],
  [{ currency: "BRL", status: "ENDED" as const, value: 35000 }],
])("SHOULD draw nothing for %j", (plan) => {
  render(<ExpensePlanChip plan={plan} testID="chip" />);

  expect(screen.queryByTestId("chip")).toBeNull();
});

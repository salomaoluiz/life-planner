import { render, screen } from "@tests";

import TripLockedChip from "./";

it("SHOULD show the locked trip of a form opened from a trip (spec 144 rule 7)", () => {
  render(<TripLockedChip name="Portugal" />);

  expect(screen.getByTestId("finance.form.tripLocked")).toBeOnTheScreen();
  expect(
    screen.getByText(/financial\.transactions\.form\.tripLocked/),
  ).toBeOnTheScreen();
});

it("SHOULD draw nothing WHEN the form is not opened from a trip", () => {
  render(<TripLockedChip />);

  expect(screen.queryByTestId("finance.form.tripLocked")).toBeNull();
});

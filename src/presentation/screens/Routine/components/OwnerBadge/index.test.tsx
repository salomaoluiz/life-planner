import { render, screen } from "@tests";

import OwnerBadge from "./index";

it("SHOULD say Personal WHEN the owner name is empty", () => {
  render(<OwnerBadge name="" />);

  expect(screen.getByText("routines.form.personal")).toBeOnTheScreen();
});

it("SHOULD show the family name", () => {
  render(<OwnerBadge name="Family One" />);

  expect(screen.getByText("Family One")).toBeOnTheScreen();
});

it("SHOULD say the family is archived WHEN the routine is read only", () => {
  render(<OwnerBadge name="Family One" readOnly testID="badge" />);

  expect(screen.getByText("routines.archived.family")).toBeOnTheScreen();
  expect(screen.queryByText("Family One")).toBeNull();
});

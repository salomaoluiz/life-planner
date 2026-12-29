import { fireEvent, render, screen } from "@tests";

import FamilyChips from "./";

const families = [
  {
    archived: false,
    id: "f-1",
    label: "Home",
    testID: "routines.balance.family.f-1",
    value: "f-1",
  },
  {
    archived: true,
    id: "f-2",
    label: "Old",
    testID: "routines.balance.family.f-2",
    value: "f-2",
  },
];

it("SHOULD show nothing with fewer than two families", () => {
  render(
    <FamilyChips
      families={families.slice(0, 1)}
      familyId="f-1"
      onChange={jest.fn()}
    />,
  );

  expect(screen.queryByTestId("routines.balance.families")).toBeNull();
});

it("SHOULD pick a family AND mark an archived one read only", () => {
  const onChange = jest.fn();

  render(
    <FamilyChips families={families} familyId="f-1" onChange={onChange} />,
  );
  fireEvent.press(screen.getByTestId("routines.balance.family.f-2"));

  expect(onChange).toHaveBeenCalledWith("f-2");
  expect(screen.getByTestId("routines.balance.families")).toBeOnTheScreen();
  expect(screen.getByText(/routines.balance.readOnly/)).toBeOnTheScreen();
});

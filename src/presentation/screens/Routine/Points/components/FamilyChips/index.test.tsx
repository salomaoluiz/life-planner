import { fireEvent, render, screen } from "@tests";

import FamilyChips from "./";

const families = [
  {
    archived: false,
    label: "Home",
    testID: "routines.points.family.f-1",
    value: "f-1",
  },
  {
    archived: true,
    label: "Old",
    testID: "routines.points.family.f-2",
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

  expect(screen.queryByTestId("routines.points.families")).toBeNull();
});

it("SHOULD pick a family", () => {
  const onChange = jest.fn();

  render(
    <FamilyChips families={families} familyId="f-1" onChange={onChange} />,
  );
  fireEvent.press(screen.getByTestId("routines.points.family.f-2"));

  expect(screen.getByTestId("routines.points.families")).toBeOnTheScreen();
  expect(onChange).toHaveBeenCalledWith("f-2");
});

import { fireEvent, render, screen } from "@tests";

import TodayToolbar, { TodayToolbarProps } from "./index";

function setup(overrides: Partial<TodayToolbarProps> = {}) {
  const props: TodayToolbarProps = {
    chips: [],
    group: "PERIOD",
    onGroupChange: jest.fn(),
    onlyMine: false,
    onOnlyMineChange: jest.fn(),
    onOwnerChange: jest.fn(),
    ownerFilter: "ALL",
    ...overrides,
  };

  render(<TodayToolbar {...props} />);

  return props;
}

it("SHOULD switch the grouping AND toggle only mine", () => {
  const props = setup();

  fireEvent.press(screen.getByTestId("routines.today.group-person"));
  fireEvent.press(screen.getByTestId("routines.today.only-mine"));

  expect(props.onGroupChange).toHaveBeenCalledWith("PERSON");
  expect(props.onOnlyMineChange).toHaveBeenCalledTimes(1);
});

it("SHOULD offer the room grouping (spec 185)", () => {
  const props = setup();

  fireEvent.press(screen.getByTestId("routines.today.groupByRoom"));

  expect(props.onGroupChange).toHaveBeenCalledWith("ROOM");
});

it("SHOULD show NO owner chips with a single owner", () => {
  setup();

  expect(screen.queryByTestId("routines.today.owner-chips")).toBeNull();
});

it("SHOULD show the owner chips WHEN given AND pick one", () => {
  const props = setup({
    chips: [
      {
        id: "all",
        label: "All",
        testID: "routines.today.chip-all",
        value: "ALL",
      },
      {
        id: "f-1",
        label: "Family One",
        testID: "routines.today.chip.f-1",
        value: "f-1",
      },
    ],
  });

  fireEvent.press(screen.getByTestId("routines.today.chip.f-1"));

  expect(screen.getByTestId("routines.today.owner-chips")).toBeOnTheScreen();
  expect(props.onOwnerChange).toHaveBeenCalledWith("f-1");
});

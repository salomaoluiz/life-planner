import { fireEvent, render, screen } from "@tests";

import WeekNav, { WeekNavProps } from "./";

function setup(overrides: Partial<WeekNavProps> = {}) {
  const props: WeekNavProps = {
    canNext: true,
    canPrev: true,
    compact: false,
    isCurrent: false,
    label: "21 a 27 dez",
    onCurrent: jest.fn(),
    onNext: jest.fn(),
    onPrev: jest.fn(),
    ...overrides,
  };

  render(<WeekNav {...props} />);

  return props;
}

it("SHOULD step the week both ways AND go back to this week", () => {
  const props = setup();

  fireEvent.press(screen.getByTestId("routines.balance.week.prev"));
  fireEvent.press(screen.getByTestId("routines.balance.week.next"));
  fireEvent.press(screen.getByTestId("routines.balance.week.current"));

  expect(props.onPrev).toHaveBeenCalled();
  expect(props.onNext).toHaveBeenCalled();
  expect(props.onCurrent).toHaveBeenCalled();
  expect(screen.getByTestId("routines.balance.week.label")).toHaveTextContent(
    "21 a 27 dez",
  );
});

it("SHOULD hide the This week chip on the current week", () => {
  setup({ isCurrent: true });

  expect(screen.queryByTestId("routines.balance.week.current")).toBeNull();
});

it("SHOULD disable an arrow at the bound", () => {
  const props = setup({ canPrev: false });

  fireEvent.press(screen.getByTestId("routines.balance.week.prev"));

  expect(props.onPrev).not.toHaveBeenCalled();
});

it("SHOULD say this week in the label on the phone, with no chip", () => {
  setup({ compact: true, isCurrent: true });

  expect(screen.getByTestId("routines.balance.week.label")).toHaveTextContent(
    /routines.balance.thisWeekSuffix/,
  );
  expect(screen.queryByTestId("routines.balance.week.current")).toBeNull();
});

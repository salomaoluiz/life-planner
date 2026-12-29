import { fireEvent, render, screen } from "@tests";

import DayNav, { DayNavProps } from "./index";

function setup(overrides: Partial<DayNavProps> = {}) {
  const props: DayNavProps = {
    canGoNext: true,
    canGoPrev: true,
    dateLabel: "Mon, Dec 21",
    isToday: true,
    onBackToToday: jest.fn(),
    onNext: jest.fn(),
    onPrev: jest.fn(),
    ...overrides,
  };

  render(<DayNav {...props} />);

  return props;
}

it("SHOULD show the date AND move with the arrows", () => {
  const props = setup();

  fireEvent.press(screen.getByTestId("routines.today.day-prev"));
  fireEvent.press(screen.getByTestId("routines.today.day-next"));

  expect(screen.getByText("Mon, Dec 21")).toBeOnTheScreen();
  expect(props.onPrev).toHaveBeenCalledTimes(1);
  expect(props.onNext).toHaveBeenCalledTimes(1);
});

it("SHOULD hide Back to today on today AND show it on another day", () => {
  const { unmount } = render(
    <DayNav
      canGoNext
      canGoPrev
      dateLabel="x"
      isToday
      onBackToToday={jest.fn()}
      onNext={jest.fn()}
      onPrev={jest.fn()}
    />,
  );

  expect(screen.queryByTestId("routines.today.back-to-today")).toBeNull();
  unmount();

  const props = setup({ isToday: false });

  fireEvent.press(screen.getByTestId("routines.today.back-to-today"));

  expect(props.onBackToToday).toHaveBeenCalledTimes(1);
});

it("SHOULD NOT move past the window (disabled arrows)", () => {
  const props = setup({ canGoNext: false, canGoPrev: false });

  fireEvent.press(screen.getByTestId("routines.today.day-prev"));
  fireEvent.press(screen.getByTestId("routines.today.day-next"));

  expect(props.onPrev).not.toHaveBeenCalled();
  expect(props.onNext).not.toHaveBeenCalled();
});

import { render, screen } from "@tests";

import ProgressCard from "./index";

it("SHOULD read N of M done today AND the skipped count", () => {
  render(<ProgressCard done={2} skipped={1} today total={9} />);

  expect(
    screen.getByText('routines.today.progress {"done":2,"total":9}'),
  ).toBeOnTheScreen();
  expect(
    screen.getByTestId("routines.today.progress-skipped"),
  ).toBeOnTheScreen();
});

it("SHOULD hide the skipped line WHEN nothing was skipped", () => {
  render(<ProgressCard done={0} skipped={0} today total={3} />);

  expect(screen.queryByTestId("routines.today.progress-skipped")).toBeNull();
});

it("SHOULD drop 'today' on another day AND stay at zero without occurrences", () => {
  render(<ProgressCard done={0} skipped={0} today={false} total={0} />);

  expect(
    screen.getByText('routines.today.doneShort {"done":0,"total":0}'),
  ).toBeOnTheScreen();
  expect(
    screen.getByLabelText('routines.today.doneShort {"done":0,"total":0}'),
  ).toBeOnTheScreen();
});

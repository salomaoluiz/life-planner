import { render, screen } from "@tests";

import PointsChip from "./";

it("SHOULD draw nothing without points", () => {
  render(<PointsChip done={false} testID="chip" />);

  expect(screen.queryByTestId("chip")).toBeNull();
});

it("SHOULD show N pts before the mark", () => {
  render(<PointsChip done={false} points={20} testID="chip" />);

  expect(screen.getByText('routines.points.row.pts {"count":20}')).toBeTruthy();
});

it("SHOULD show the +N chip after a done mark", () => {
  render(<PointsChip done points={35} testID="chip" />);

  expect(
    screen.getByText('routines.points.row.plus {"count":35}'),
  ).toBeTruthy();
});

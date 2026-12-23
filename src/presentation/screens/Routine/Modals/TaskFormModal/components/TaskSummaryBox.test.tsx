import { render, screen } from "@tests";

import TaskSummaryBox from "./TaskSummaryBox";

it("SHOULD show the summary AND the detail line", () => {
  render(<TaskSummaryBox detail="Next: today" summary="Mon, Wed · 20:00" />);

  expect(screen.getByTestId("routines.task.summary")).toHaveTextContent(
    "Mon, Wed · 20:00",
  );
  expect(screen.getByTestId("routines.task.next")).toHaveTextContent(
    "Next: today",
  );
});

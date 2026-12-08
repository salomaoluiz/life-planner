import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useBookingViewModel from "../hooks/useBookingViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useBookingViewModel(), {
    bookingId: "book-1",
    tripId: "trip-1",
  });

  expectWithinBudget(report("booking"), "travel.booking.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useBookingViewModel(),
    { bookingId: "book-1", tripId: "trip-1" },
  );

  expectWithinBudget({ commits: commits() }, "travel.booking.render.mount");
  view.unmount();
});

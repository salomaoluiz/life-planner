import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useBookingLinkViewModel from "../hooks/useBookingLinkViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useBookingLinkViewModel(), {
    bookingId: "book-1",
    tripId: "trip-1",
  });

  expectWithinBudget(report("booking-link"), "travel.booking-link.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useBookingLinkViewModel(),
    { bookingId: "book-1", tripId: "trip-1" },
  );

  expectWithinBudget(
    { commits: commits() },
    "travel.booking-link.render.mount",
  );
  view.unmount();
});

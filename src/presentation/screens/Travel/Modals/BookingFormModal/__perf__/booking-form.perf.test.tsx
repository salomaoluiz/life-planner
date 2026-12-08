import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useBookingFormViewModel from "../hooks/useBookingFormViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useBookingFormViewModel(), {
    tripId: "trip-1",
  });

  expectWithinBudget(report("booking-form"), "travel.booking-form.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useBookingFormViewModel(),
    { tripId: "trip-1" },
  );

  expectWithinBudget(
    { commits: commits() },
    "travel.booking-form.render.mount",
  );
  view.unmount();
});

import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useItineraryViewModel from "../hooks/useItineraryViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useItineraryViewModel(), {
    id: "trip-1",
  });

  expectWithinBudget(report("trip-itinerary"), "travel.itinerary.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useItineraryViewModel(),
    { id: "trip-1" },
  );

  expectWithinBudget({ commits: commits() }, "travel.itinerary.render.mount");
  view.unmount();
});

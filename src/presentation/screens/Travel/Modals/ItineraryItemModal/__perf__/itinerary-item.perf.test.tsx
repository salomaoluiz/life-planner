import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useItineraryItemViewModel from "../hooks/useItineraryItemViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useItineraryItemViewModel(), {
    tripId: "trip-1",
  });

  expectWithinBudget(
    report("itinerary-item"),
    "travel.itinerary-item.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useItineraryItemViewModel(),
    { tripId: "trip-1" },
  );

  expectWithinBudget(
    { commits: commits() },
    "travel.itinerary-item.render.mount",
  );
  view.unmount();
});

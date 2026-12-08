import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import { tripFixture } from "@screens/Travel/mocks/fixtures";

import useItinerarySummaryViewModel from "../../../hooks/useItinerarySummaryViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(
    () => useItinerarySummaryViewModel(tripFixture(), true),
    { id: "trip-1" },
  );

  expectWithinBudget(
    report("itinerary-section"),
    "travel.itinerary-section.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useItinerarySummaryViewModel(tripFixture(), true),
    { id: "trip-1" },
  );

  expectWithinBudget(
    { commits: commits() },
    "travel.itinerary-section.render.mount",
  );
  view.unmount();
});

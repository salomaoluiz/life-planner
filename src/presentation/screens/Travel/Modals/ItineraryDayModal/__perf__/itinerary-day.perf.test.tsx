import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useItineraryDayViewModel from "../hooks/useItineraryDayViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useItineraryDayViewModel(), {
    date: "2027-04-12",
    tripId: "trip-1",
  });

  expectWithinBudget(
    report("itinerary-day"),
    "travel.itinerary-day.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useItineraryDayViewModel(),
    { date: "2027-04-12", tripId: "trip-1" },
  );

  expectWithinBudget(
    { commits: commits() },
    "travel.itinerary-day.render.mount",
  );
  view.unmount();
});

import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useTripsViewModel from "../hooks/useTripsViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useTripsViewModel());

  expectWithinBudget(report("trips"), "travel.trips.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(() => useTripsViewModel());

  expectWithinBudget({ commits: commits() }, "travel.trips.render.mount");
  view.unmount();
});

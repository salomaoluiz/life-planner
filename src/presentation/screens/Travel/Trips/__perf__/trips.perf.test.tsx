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

// Spec 164 section 11: the Ideas tab has its own budget (one IDEAS page + counts and place count in the payload).
const ideasParams = { tab: "ideas" };

it("SHOULD open the Ideas tab within the request budget", async () => {
  const view = await openScreen(() => useTripsViewModel(), ideasParams);

  expectWithinBudget(report("ideas"), "travel.ideas.mount.cold");
  view.unmount();
});

it("SHOULD mount the Ideas tab within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useTripsViewModel(),
    ideasParams,
  );

  expectWithinBudget({ commits: commits() }, "travel.ideas.render.mount");
  view.unmount();
});

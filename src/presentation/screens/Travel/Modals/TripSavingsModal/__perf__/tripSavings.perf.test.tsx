import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useTripSavingsViewModel from "../hooks/useTripSavingsViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useTripSavingsViewModel(), {
    id: "trip-1",
    ownerId: "owner-1",
  });

  expectWithinBudget(report("trip-savings"), "travel.savings.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useTripSavingsViewModel(),
    { id: "trip-1", ownerId: "owner-1" },
  );

  expectWithinBudget({ commits: commits() }, "travel.savings.render.mount");
  view.unmount();
});

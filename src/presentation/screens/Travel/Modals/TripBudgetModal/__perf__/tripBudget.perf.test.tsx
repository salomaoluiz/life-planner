import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useTripBudgetViewModel from "../hooks/useTripBudgetViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useTripBudgetViewModel(), {
    id: "trip-1",
    ownerId: "owner-1",
  });

  expectWithinBudget(report("trip-budget"), "travel.budget.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useTripBudgetViewModel(),
    { id: "trip-1", ownerId: "owner-1" },
  );

  expectWithinBudget({ commits: commits() }, "travel.budget.render.mount");
  view.unmount();
});

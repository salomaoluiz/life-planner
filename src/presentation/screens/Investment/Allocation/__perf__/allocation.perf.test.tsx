import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useAllocationViewModel from "../hooks/useAllocationViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(useAllocationViewModel);

  expectWithinBudget(report("allocation"), "investment.allocation.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(useAllocationViewModel);

  expectWithinBudget(
    { commits: commits() },
    "investment.allocation.render.mount",
  );
  view.unmount();
});

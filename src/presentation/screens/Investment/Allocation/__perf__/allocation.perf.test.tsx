import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useOwnerAllocationViewModel from "../hooks/useOwnerAllocationViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useOwnerAllocationViewModel("user-id"));

  expectWithinBudget(report("allocation"), "investment.allocation.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(() =>
    useOwnerAllocationViewModel("user-id"),
  );

  expectWithinBudget(
    { commits: commits() },
    "investment.allocation.render.mount",
  );
  view.unmount();
});

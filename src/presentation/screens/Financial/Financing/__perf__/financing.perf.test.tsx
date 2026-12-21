import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useFinancingListViewModel from "../hooks/useFinancingListViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(useFinancingListViewModel);

  expectWithinBudget(report("financing"), "financial.financing.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(useFinancingListViewModel);

  expectWithinBudget(
    { commits: commits() },
    "financial.financing.render.mount",
  );
  view.unmount();
});

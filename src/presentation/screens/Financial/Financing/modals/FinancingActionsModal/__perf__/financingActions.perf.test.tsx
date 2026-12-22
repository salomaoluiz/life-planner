import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useFinancingActionsViewModel from "../hooks/useFinancingActionsViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(useFinancingActionsViewModel, {
    id: "f1c2b9e6-1d2a-4c55-9a7e-0b8e3c1f2a10",
    tab: "amortize",
  });

  expectWithinBudget(
    report("financingActions"),
    "financial.financingActions.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    useFinancingActionsViewModel,
    { id: "f1c2b9e6-1d2a-4c55-9a7e-0b8e3c1f2a10", tab: "amortize" },
  );

  expectWithinBudget(
    { commits: commits() },
    "financial.financingActions.render.mount",
  );
  view.unmount();
});

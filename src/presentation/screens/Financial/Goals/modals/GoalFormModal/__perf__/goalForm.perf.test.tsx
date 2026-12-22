import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useGoalFormViewModel from "../hooks/useGoalFormViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(useGoalFormViewModel);

  expectWithinBudget(report("goalForm"), "financial.goalForm.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(useGoalFormViewModel);

  expectWithinBudget({ commits: commits() }, "financial.goalForm.render.mount");
  view.unmount();
});

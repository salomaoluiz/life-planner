import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useGoalsListViewModel from "../hooks/useGoalsListViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(useGoalsListViewModel);

  expectWithinBudget(report("goals"), "financial.goals.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(useGoalsListViewModel);

  expectWithinBudget({ commits: commits() }, "financial.goals.render.mount");
  view.unmount();
});

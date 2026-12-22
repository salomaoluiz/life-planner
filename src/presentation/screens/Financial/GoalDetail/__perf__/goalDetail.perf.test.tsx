import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useGoalDetailViewModel from "../hooks/useGoalDetailViewModel";

setupPerf();

const GOAL_ID = "c1c2b9e6-1d2a-4c55-9a7e-0b8e3c1f2a10";

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(useGoalDetailViewModel, { id: GOAL_ID });

  expectWithinBudget(report("goalDetail"), "financial.goalDetail.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(useGoalDetailViewModel, {
    id: GOAL_ID,
  });

  expectWithinBudget(
    { commits: commits() },
    "financial.goalDetail.render.mount",
  );
  view.unmount();
});

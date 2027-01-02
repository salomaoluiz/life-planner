import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useGoalViewModel from "../hooks/useGoalViewModel";

setupPerf();

const params = { familyId: "family-1" };

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useGoalViewModel(), params);

  expectWithinBudget(report("points-goal"), "routine.points-goal.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useGoalViewModel(),
    params,
  );

  expectWithinBudget(
    { commits: commits() },
    "routine.points-goal.render.mount",
  );
  view.unmount();
});

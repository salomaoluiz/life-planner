import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useGoalEntryViewModel from "../hooks/useGoalEntryViewModel";

setupPerf();

const params = { dueDate: "2026-12-21", taskId: "task-1" };

it("SHOULD open within the goal entries budget", async () => {
  const view = await openScreen(() => useGoalEntryViewModel(), params);

  expectWithinBudget(report("goal-entries"), "routine.goal-entries.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useGoalEntryViewModel(),
    params,
  );

  expectWithinBudget(
    { commits: commits() },
    "routine.goal-entries.render.mount",
  );
  view.unmount();
});

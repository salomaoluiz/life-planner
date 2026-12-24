import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useTaskTurnsViewModel from "../hooks/useTaskTurnsViewModel";

setupPerf();

const params = { taskId: "task-1" };

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useTaskTurnsViewModel(), params);

  expectWithinBudget(report("task-turns"), "routine.task-turns.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useTaskTurnsViewModel(),
    params,
  );

  expectWithinBudget({ commits: commits() }, "routine.task-turns.render.mount");
  view.unmount();
});

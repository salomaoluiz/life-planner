import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useSwapRequestViewModel from "../hooks/useSwapRequestViewModel";

setupPerf();

const params = {
  dueDate: "2026-12-21",
  kind: "PASS",
  taskId: "task-1",
};

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useSwapRequestViewModel(), params);

  expectWithinBudget(report("swap-request"), "routine.swap-request.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useSwapRequestViewModel(),
    params,
  );

  expectWithinBudget(
    { commits: commits() },
    "routine.swap-request.render.mount",
  );
  view.unmount();
});

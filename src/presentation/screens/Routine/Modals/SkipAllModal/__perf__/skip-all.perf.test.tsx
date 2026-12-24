import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useSkipAllViewModel from "../hooks/useSkipAllViewModel";

setupPerf();

const params = {
  dueDates: "2026-12-20,2026-12-21",
  routineId: "routine-1",
  taskId: "task-1",
};

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useSkipAllViewModel(), params);

  expectWithinBudget(report("skip-all"), "routine.skip-all.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useSkipAllViewModel(),
    params,
  );

  expectWithinBudget({ commits: commits() }, "routine.skip-all.render.mount");
  view.unmount();
});

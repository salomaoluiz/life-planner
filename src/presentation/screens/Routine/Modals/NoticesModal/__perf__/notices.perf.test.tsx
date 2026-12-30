import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useNoticesViewModel from "../hooks/useNoticesViewModel";

setupPerf();

const params = { routineId: "routine-1" };

// Spec 180: the "Routine notices" modal reads the notices of one routine, nothing else.
it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useNoticesViewModel(), params);

  expectWithinBudget(report("notices"), "routine.notices.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useNoticesViewModel(),
    params,
  );

  expectWithinBudget({ commits: commits() }, "routine.notices.render.mount");
  view.unmount();
});

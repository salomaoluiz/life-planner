import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useMoveToFamilyViewModel from "../hooks/useMoveToFamilyViewModel";

setupPerf();

const params = { id: "routine-1" };

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useMoveToFamilyViewModel(), params);

  expectWithinBudget(report("move-family"), "routine.move-family.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useMoveToFamilyViewModel(),
    params,
  );

  expectWithinBudget(
    { commits: commits() },
    "routine.move-family.render.mount",
  );
  view.unmount();
});

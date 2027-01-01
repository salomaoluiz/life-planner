import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useRewardFormViewModel from "../hooks/useRewardFormViewModel";

setupPerf();

const params = { familyId: "family-1" };

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useRewardFormViewModel(), params);

  expectWithinBudget(report("reward-form"), "routine.reward-form.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useRewardFormViewModel(),
    params,
  );

  expectWithinBudget(
    { commits: commits() },
    "routine.reward-form.render.mount",
  );
  view.unmount();
});

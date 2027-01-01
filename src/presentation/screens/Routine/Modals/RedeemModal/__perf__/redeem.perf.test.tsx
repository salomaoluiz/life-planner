import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useRedeemViewModel from "../hooks/useRedeemViewModel";

setupPerf();

const params = { familyId: "family-1", rewardId: "rew-1" };

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useRedeemViewModel(), params);

  expectWithinBudget(report("redeem"), "routine.redeem.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useRedeemViewModel(),
    params,
  );

  expectWithinBudget({ commits: commits() }, "routine.redeem.render.mount");
  view.unmount();
});

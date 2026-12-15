import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useShareExpenseViewModel from "../hooks/useShareExpenseViewModel";

setupPerf();

const params = {
  targetId: "tx-1",
  targetKind: "TRANSACTION",
  tripId: "trip-1",
};

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useShareExpenseViewModel(), params);

  expectWithinBudget(report("split-share"), "travel.split-share.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useShareExpenseViewModel(),
    params,
  );

  expectWithinBudget({ commits: commits() }, "travel.split-share.render.mount");
  view.unmount();
});

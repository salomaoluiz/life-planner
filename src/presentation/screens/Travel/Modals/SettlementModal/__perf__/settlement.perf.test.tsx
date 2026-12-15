import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useSettlementViewModel from "../hooks/useSettlementViewModel";

setupPerf();

const params = { tripId: "trip-1" };

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useSettlementViewModel(), params);

  expectWithinBudget(report("settlement"), "travel.settlement.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useSettlementViewModel(),
    params,
  );

  expectWithinBudget({ commits: commits() }, "travel.settlement.render.mount");
  view.unmount();
});

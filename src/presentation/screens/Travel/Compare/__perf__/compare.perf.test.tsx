import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useCompareViewModel from "../hooks/useCompareViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useCompareViewModel());

  expectWithinBudget(report("trip-compare"), "travel.compare.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(() => useCompareViewModel());

  expectWithinBudget({ commits: commits() }, "travel.compare.render.mount");
  view.unmount();
});

import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import usePackingViewModel from "../hooks/usePackingViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => usePackingViewModel(), { id: "trip-1" });

  expectWithinBudget(report("packing"), "travel.packing.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => usePackingViewModel(),
    { id: "trip-1" },
  );

  expectWithinBudget({ commits: commits() }, "travel.packing.render.mount");
  view.unmount();
});

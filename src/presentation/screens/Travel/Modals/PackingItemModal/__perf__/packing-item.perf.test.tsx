import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import usePackingItemViewModel from "../hooks/usePackingItemViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => usePackingItemViewModel(), {
    tripId: "trip-1",
  });

  expectWithinBudget(report("packing-item"), "travel.packing-item.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => usePackingItemViewModel(),
    { tripId: "trip-1" },
  );

  expectWithinBudget(
    { commits: commits() },
    "travel.packing-item.render.mount",
  );
  view.unmount();
});

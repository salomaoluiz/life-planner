import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import usePackingApplyViewModel from "../hooks/usePackingApplyViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => usePackingApplyViewModel(), {
    tripId: "trip-1",
  });

  expectWithinBudget(
    report("packing-apply"),
    "travel.packing-apply.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => usePackingApplyViewModel(),
    { tripId: "trip-1" },
  );

  expectWithinBudget(
    { commits: commits() },
    "travel.packing-apply.render.mount",
  );
  view.unmount();
});

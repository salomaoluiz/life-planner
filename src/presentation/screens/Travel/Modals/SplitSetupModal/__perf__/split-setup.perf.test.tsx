import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useSplitSetupViewModel from "../hooks/useSplitSetupViewModel";

setupPerf();

const params = { tripId: "trip-1" };

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useSplitSetupViewModel(), params);

  expectWithinBudget(report("split-setup"), "travel.split-setup.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useSplitSetupViewModel(),
    params,
  );

  expectWithinBudget({ commits: commits() }, "travel.split-setup.render.mount");
  view.unmount();
});

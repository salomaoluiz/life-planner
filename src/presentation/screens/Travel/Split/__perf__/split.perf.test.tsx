import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useSplitViewModel from "../hooks/useSplitViewModel";

setupPerf();

const params = { id: "trip-1" };

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useSplitViewModel(), params);

  expectWithinBudget(report("split"), "travel.split.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useSplitViewModel(),
    params,
  );

  expectWithinBudget({ commits: commits() }, "travel.split.render.mount");
  view.unmount();
});

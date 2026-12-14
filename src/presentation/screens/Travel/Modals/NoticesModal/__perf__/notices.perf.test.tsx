import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useNoticesViewModel from "../hooks/useNoticesViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useNoticesViewModel(), {
    tripId: "trip-1",
  });

  expectWithinBudget(report("notices"), "travel.notices.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useNoticesViewModel(),
    { tripId: "trip-1" },
  );

  expectWithinBudget({ commits: commits() }, "travel.notices.render.mount");
  view.unmount();
});

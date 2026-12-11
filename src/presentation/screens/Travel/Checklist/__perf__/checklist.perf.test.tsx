import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useChecklistViewModel from "../hooks/useChecklistViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useChecklistViewModel(), {
    id: "trip-1",
  });

  expectWithinBudget(report("checklist"), "travel.checklist.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useChecklistViewModel(),
    { id: "trip-1" },
  );

  expectWithinBudget({ commits: commits() }, "travel.checklist.render.mount");
  view.unmount();
});

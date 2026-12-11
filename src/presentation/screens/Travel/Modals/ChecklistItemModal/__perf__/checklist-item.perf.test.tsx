import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useChecklistItemViewModel from "../hooks/useChecklistItemViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useChecklistItemViewModel(), {
    tripId: "trip-1",
  });

  expectWithinBudget(
    report("checklist-item"),
    "travel.checklist-item.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useChecklistItemViewModel(),
    { tripId: "trip-1" },
  );

  expectWithinBudget(
    { commits: commits() },
    "travel.checklist-item.render.mount",
  );
  view.unmount();
});

import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useChecklistApplyViewModel from "../hooks/useChecklistApplyViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useChecklistApplyViewModel(), {
    tripId: "trip-1",
  });

  expectWithinBudget(
    report("checklist-apply"),
    "travel.checklist-apply.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useChecklistApplyViewModel(),
    { tripId: "trip-1" },
  );

  expectWithinBudget(
    { commits: commits() },
    "travel.checklist-apply.render.mount",
  );
  view.unmount();
});

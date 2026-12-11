import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useChecklistSaveTemplateViewModel from "../hooks/useChecklistSaveTemplateViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useChecklistSaveTemplateViewModel(), {
    tripId: "trip-1",
  });

  expectWithinBudget(
    report("checklist-save-template"),
    "travel.checklist-save-template.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useChecklistSaveTemplateViewModel(),
    { tripId: "trip-1" },
  );

  expectWithinBudget(
    { commits: commits() },
    "travel.checklist-save-template.render.mount",
  );
  view.unmount();
});

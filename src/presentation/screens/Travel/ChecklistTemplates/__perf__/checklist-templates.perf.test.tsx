import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useChecklistTemplatesViewModel from "../hooks/useChecklistTemplatesViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useChecklistTemplatesViewModel(), {});

  expectWithinBudget(
    report("checklist-templates"),
    "travel.checklist-templates.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useChecklistTemplatesViewModel(),
    {},
  );

  expectWithinBudget(
    { commits: commits() },
    "travel.checklist-templates.render.mount",
  );
  view.unmount();
});

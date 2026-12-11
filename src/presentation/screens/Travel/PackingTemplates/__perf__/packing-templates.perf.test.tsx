import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import usePackingTemplatesViewModel from "../hooks/usePackingTemplatesViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => usePackingTemplatesViewModel(), {});

  expectWithinBudget(
    report("packing-templates"),
    "travel.packing-templates.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => usePackingTemplatesViewModel(),
    {},
  );

  expectWithinBudget(
    { commits: commits() },
    "travel.packing-templates.render.mount",
  );
  view.unmount();
});

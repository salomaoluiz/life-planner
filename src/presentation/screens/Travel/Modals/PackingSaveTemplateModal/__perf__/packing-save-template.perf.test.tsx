import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import usePackingSaveTemplateViewModel from "../hooks/usePackingSaveTemplateViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => usePackingSaveTemplateViewModel(), {
    tripId: "trip-1",
  });

  expectWithinBudget(
    report("packing-save-template"),
    "travel.packing-save-template.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => usePackingSaveTemplateViewModel(),
    { tripId: "trip-1" },
  );

  expectWithinBudget(
    { commits: commits() },
    "travel.packing-save-template.render.mount",
  );
  view.unmount();
});

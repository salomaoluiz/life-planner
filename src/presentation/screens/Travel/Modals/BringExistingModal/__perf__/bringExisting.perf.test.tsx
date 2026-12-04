import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useBringExistingViewModel from "../hooks/useBringExistingViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useBringExistingViewModel(), {
    id: "trip-1",
  });

  expectWithinBudget(report("bring-existing"), "travel.bring.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useBringExistingViewModel(),
    { id: "trip-1" },
  );

  expectWithinBudget({ commits: commits() }, "travel.bring.render.mount");
  view.unmount();
});

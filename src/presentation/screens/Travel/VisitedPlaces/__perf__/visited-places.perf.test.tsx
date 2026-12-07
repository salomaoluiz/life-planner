import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useVisitedPlacesViewModel from "../hooks/useVisitedPlacesViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useVisitedPlacesViewModel());

  expectWithinBudget(
    report("visited-places"),
    "travel.visited-places.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(() =>
    useVisitedPlacesViewModel(),
  );

  expectWithinBudget(
    { commits: commits() },
    "travel.visited-places.render.mount",
  );
  view.unmount();
});

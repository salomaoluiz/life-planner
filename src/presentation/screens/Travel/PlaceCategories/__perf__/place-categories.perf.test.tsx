import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import usePlaceCategoriesViewModel from "../hooks/usePlaceCategoriesViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => usePlaceCategoriesViewModel());

  expectWithinBudget(
    report("place-categories"),
    "travel.place-categories.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(() =>
    usePlaceCategoriesViewModel(),
  );

  expectWithinBudget(
    { commits: commits() },
    "travel.place-categories.render.mount",
  );
  view.unmount();
});

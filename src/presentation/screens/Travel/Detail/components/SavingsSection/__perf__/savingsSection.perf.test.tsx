import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import { tripFixture } from "@screens/Travel/mocks/fixtures";

import useSavingsSectionViewModel from "../../../hooks/useSavingsSectionViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(
    () => useSavingsSectionViewModel(tripFixture(), true),
    { id: "trip-1" },
  );

  expectWithinBudget(
    report("savings-section"),
    "travel.savings-section.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useSavingsSectionViewModel(tripFixture(), true),
    { id: "trip-1" },
  );

  expectWithinBudget(
    { commits: commits() },
    "travel.savings-section.render.mount",
  );
  view.unmount();
});

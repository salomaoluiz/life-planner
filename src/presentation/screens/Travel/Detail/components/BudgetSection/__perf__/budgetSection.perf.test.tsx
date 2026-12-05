import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import { tripFixture } from "@screens/Travel/mocks/fixtures";

import useBudgetSectionViewModel from "../../../hooks/useBudgetSectionViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(
    () => useBudgetSectionViewModel(tripFixture(), true),
    { id: "trip-1" },
  );

  expectWithinBudget(
    report("budget-section"),
    "travel.budget-section.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useBudgetSectionViewModel(tripFixture(), true),
    { id: "trip-1" },
  );

  expectWithinBudget(
    { commits: commits() },
    "travel.budget-section.render.mount",
  );
  view.unmount();
});

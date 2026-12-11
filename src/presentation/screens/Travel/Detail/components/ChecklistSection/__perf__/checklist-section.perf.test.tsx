import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import { tripFixture } from "@screens/Travel/mocks/fixtures";

import useChecklistSectionViewModel from "../useChecklistSectionViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(
    () => useChecklistSectionViewModel(tripFixture(), true),
    { id: "trip-1" },
  );

  expectWithinBudget(
    report("checklist-section"),
    "travel.checklist-section.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useChecklistSectionViewModel(tripFixture(), true),
    { id: "trip-1" },
  );

  expectWithinBudget(
    { commits: commits() },
    "travel.checklist-section.render.mount",
  );
  view.unmount();
});

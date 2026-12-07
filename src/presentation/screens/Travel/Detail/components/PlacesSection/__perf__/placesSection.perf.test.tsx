import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import { tripFixture } from "@screens/Travel/mocks/fixtures";

import usePlacesSectionViewModel from "../usePlacesSectionViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(
    () => usePlacesSectionViewModel(tripFixture(), true),
    { id: "trip-1" },
  );

  expectWithinBudget(
    report("places-section"),
    "travel.places-section.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => usePlacesSectionViewModel(tripFixture(), true),
    { id: "trip-1" },
  );

  expectWithinBudget(
    { commits: commits() },
    "travel.places-section.render.mount",
  );
  view.unmount();
});

import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import usePointsSettingsViewModel from "../hooks/usePointsSettingsViewModel";

setupPerf();

const params = { familyId: "family-1" };

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => usePointsSettingsViewModel(), params);

  expectWithinBudget(
    report("points-settings"),
    "routine.points-settings.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => usePointsSettingsViewModel(),
    params,
  );

  expectWithinBudget(
    { commits: commits() },
    "routine.points-settings.render.mount",
  );
  view.unmount();
});

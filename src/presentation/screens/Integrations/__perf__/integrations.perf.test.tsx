import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useIntegrationsViewModel from "../hooks/useIntegrationsViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(useIntegrationsViewModel);

  expectWithinBudget(report("integrations"), "configs.integrations.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(useIntegrationsViewModel);

  expectWithinBudget(
    { commits: commits() },
    "configs.integrations.render.mount",
  );
  view.unmount();
});

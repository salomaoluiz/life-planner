import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useIntegrationsLinkViewModel from "../containers/IntegrationsLink/hooks/useIntegrationsLinkViewModel";

setupPerf();

// Spec 165 F5: the Config screen now reads the API token count for the Integrations chip.
it("SHOULD open within the request budget", async () => {
  const view = await openScreen(useIntegrationsLinkViewModel);

  expectWithinBudget(report("settings"), "configs.settings.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    useIntegrationsLinkViewModel,
  );

  expectWithinBudget({ commits: commits() }, "configs.settings.render.mount");
  view.unmount();
});

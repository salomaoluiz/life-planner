import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useDataSourcesViewModel from "../hooks/useDataSourcesViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(useDataSourcesViewModel);

  expectWithinBudget(
    report("dataSources"),
    "investment.dataSources.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(useDataSourcesViewModel);

  expectWithinBudget(
    { commits: commits() },
    "investment.dataSources.render.mount",
  );
  view.unmount();
});

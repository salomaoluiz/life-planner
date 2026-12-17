import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useTokenCreatedViewModel from "../hooks/useTokenCreatedViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(useTokenCreatedViewModel);

  expectWithinBudget(
    report("token-created"),
    "configs.tokenCreated.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(useTokenCreatedViewModel);

  expectWithinBudget(
    { commits: commits() },
    "configs.tokenCreated.render.mount",
  );
  view.unmount();
});

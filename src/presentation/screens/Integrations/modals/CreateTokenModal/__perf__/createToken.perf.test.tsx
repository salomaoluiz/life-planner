import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useCreateTokenViewModel from "../hooks/useCreateTokenViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(useCreateTokenViewModel);

  expectWithinBudget(report("create-token"), "configs.tokenCreate.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(useCreateTokenViewModel);

  expectWithinBudget(
    { commits: commits() },
    "configs.tokenCreate.render.mount",
  );
  view.unmount();
});

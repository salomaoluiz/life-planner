import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useInboxViewModel from "../hooks/useInboxViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(useInboxViewModel);

  expectWithinBudget(report("inbox"), "financial.inbox.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(useInboxViewModel);

  expectWithinBudget({ commits: commits() }, "financial.inbox.render.mount");
  view.unmount();
});

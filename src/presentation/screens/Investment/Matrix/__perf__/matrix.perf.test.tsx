import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useMatrixViewModel from "../hooks/useMatrixViewModel";

setupPerf();

const params = {};

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(useMatrixViewModel, params);

  expectWithinBudget(report("matrix"), "investment.matrix.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(useMatrixViewModel, params);

  expectWithinBudget({ commits: commits() }, "investment.matrix.render.mount");
  view.unmount();
});

import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useMatrixHistoryViewModel from "../hooks/useMatrixHistoryViewModel";

setupPerf();

const params = { id: "asset-1" };

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(useMatrixHistoryViewModel, params);

  expectWithinBudget(
    report("matrix-history"),
    "investment.matrix-history.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    useMatrixHistoryViewModel,
    params,
  );

  expectWithinBudget(
    { commits: commits() },
    "investment.matrix-history.render.mount",
  );
  view.unmount();
});

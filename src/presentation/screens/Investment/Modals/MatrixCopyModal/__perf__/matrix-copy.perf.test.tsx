import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useMatrixCopyModalViewModel from "../hooks/useMatrixCopyModalViewModel";

setupPerf();

const params = { ownerId: "user-id" };

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(useMatrixCopyModalViewModel, params);

  expectWithinBudget(
    report("matrix-copy"),
    "investment.matrix-copy.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    useMatrixCopyModalViewModel,
    params,
  );

  expectWithinBudget(
    { commits: commits() },
    "investment.matrix-copy.render.mount",
  );
  view.unmount();
});

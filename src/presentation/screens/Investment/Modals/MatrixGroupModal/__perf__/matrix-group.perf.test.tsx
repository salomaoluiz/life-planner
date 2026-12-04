import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useMatrixGroupModalViewModel from "../hooks/useMatrixGroupModalViewModel";

setupPerf();

const params = { groupId: "group-1", ownerId: "user-id" };

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(useMatrixGroupModalViewModel, params);

  expectWithinBudget(
    report("matrix-group"),
    "investment.matrix-group.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    useMatrixGroupModalViewModel,
    params,
  );

  expectWithinBudget(
    { commits: commits() },
    "investment.matrix-group.render.mount",
  );
  view.unmount();
});

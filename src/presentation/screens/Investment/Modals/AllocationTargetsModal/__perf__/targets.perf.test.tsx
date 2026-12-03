import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useAllocationTargetsModalViewModel from "../hooks/useAllocationTargetsModalViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(useAllocationTargetsModalViewModel, {
    ownerId: "user-id",
  });

  expectWithinBudget(
    report("allocation-targets"),
    "investment.allocation-targets.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    useAllocationTargetsModalViewModel,
    { ownerId: "user-id" },
  );

  expectWithinBudget(
    { commits: commits() },
    "investment.allocation-targets.render.mount",
  );
  view.unmount();
});

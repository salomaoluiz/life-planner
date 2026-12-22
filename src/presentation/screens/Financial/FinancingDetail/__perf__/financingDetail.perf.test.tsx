import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useFinancingDetailViewModel from "../hooks/useFinancingDetailViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(useFinancingDetailViewModel, {
    id: "f1c2b9e6-1d2a-4c55-9a7e-0b8e3c1f2a10",
  });

  expectWithinBudget(
    report("financingDetail"),
    "financial.financingDetail.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    useFinancingDetailViewModel,
    { id: "f1c2b9e6-1d2a-4c55-9a7e-0b8e3c1f2a10" },
  );

  expectWithinBudget(
    { commits: commits() },
    "financial.financingDetail.render.mount",
  );
  view.unmount();
});

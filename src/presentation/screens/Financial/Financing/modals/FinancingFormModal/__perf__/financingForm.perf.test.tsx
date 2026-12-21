import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useFinancingFormViewModel from "../hooks/useFinancingFormViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(useFinancingFormViewModel);

  expectWithinBudget(
    report("financingForm"),
    "financial.financingForm.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(useFinancingFormViewModel);

  expectWithinBudget(
    { commits: commits() },
    "financial.financingForm.render.mount",
  );
  view.unmount();
});

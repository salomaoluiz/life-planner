import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useConfirmAmountViewModel from "../hooks/useConfirmAmountViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(useConfirmAmountViewModel);

  expectWithinBudget(
    report("confirmAmount"),
    "financial.confirmAmount.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(useConfirmAmountViewModel);

  expectWithinBudget(
    { commits: commits() },
    "financial.confirmAmount.render.mount",
  );
  view.unmount();
});

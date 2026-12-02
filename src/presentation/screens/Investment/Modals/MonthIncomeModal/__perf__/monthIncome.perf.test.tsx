import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useMonthIncomeModalViewModel from "../hooks/useMonthIncomeModalViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(useMonthIncomeModalViewModel);

  expectWithinBudget(
    report("monthIncome"),
    "investment.monthIncome.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    useMonthIncomeModalViewModel,
  );

  expectWithinBudget(
    { commits: commits() },
    "investment.monthIncome.render.mount",
  );
  view.unmount();
});

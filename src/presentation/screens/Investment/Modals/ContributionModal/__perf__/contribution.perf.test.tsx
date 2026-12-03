import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useContributionModalViewModel from "../hooks/useContributionModalViewModel";

setupPerf();

const params = { amountCents: "100000", ownerId: "user-id" };

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(useContributionModalViewModel, params);

  expectWithinBudget(
    report("contribution"),
    "investment.contribution.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    useContributionModalViewModel,
    params,
  );

  expectWithinBudget(
    { commits: commits() },
    "investment.contribution.render.mount",
  );
  view.unmount();
});

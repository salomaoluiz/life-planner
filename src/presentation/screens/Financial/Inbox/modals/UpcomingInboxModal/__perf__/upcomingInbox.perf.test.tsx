import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useUpcomingInboxViewModel from "../hooks/useUpcomingInboxViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(useUpcomingInboxViewModel);

  expectWithinBudget(
    report("upcomingInbox"),
    "financial.upcomingInbox.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(useUpcomingInboxViewModel);

  expectWithinBudget(
    { commits: commits() },
    "financial.upcomingInbox.render.mount",
  );
  view.unmount();
});

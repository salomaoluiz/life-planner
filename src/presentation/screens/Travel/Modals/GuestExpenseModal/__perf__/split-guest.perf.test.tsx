import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useGuestExpenseViewModel from "../hooks/useGuestExpenseViewModel";

setupPerf();

const params = { tripId: "trip-1" };

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useGuestExpenseViewModel(), params);

  expectWithinBudget(report("split-guest"), "travel.split-guest.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useGuestExpenseViewModel(),
    params,
  );

  expectWithinBudget({ commits: commits() }, "travel.split-guest.render.mount");
  view.unmount();
});

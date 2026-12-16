import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useTripCurrencyViewModel from "../hooks/useTripCurrencyViewModel";

setupPerf();

const params = { id: "trip-1", mode: "buy", ownerId: "owner-1" };

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useTripCurrencyViewModel(), params);

  expectWithinBudget(report("trip-currency"), "travel.currency.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useTripCurrencyViewModel(),
    params,
  );

  expectWithinBudget({ commits: commits() }, "travel.currency.render.mount");
  view.unmount();
});

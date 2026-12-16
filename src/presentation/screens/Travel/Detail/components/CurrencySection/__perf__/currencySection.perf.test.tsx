import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import { tripFixture } from "@screens/Travel/mocks/fixtures";

import useCurrencySectionViewModel from "../../../hooks/useCurrencySectionViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(
    () => useCurrencySectionViewModel(tripFixture({ currency: "USD" }), true),
    { id: "trip-1" },
  );

  expectWithinBudget(
    report("currency-section"),
    "travel.currency-section.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useCurrencySectionViewModel(tripFixture({ currency: "USD" }), true),
    { id: "trip-1" },
  );

  expectWithinBudget(
    { commits: commits() },
    "travel.currency-section.render.mount",
  );
  view.unmount();
});

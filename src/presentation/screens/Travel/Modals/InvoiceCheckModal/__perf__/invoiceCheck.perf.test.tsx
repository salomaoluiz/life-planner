import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useInvoiceCheckViewModel from "../hooks/useInvoiceCheckViewModel";

setupPerf();

const params = { id: "trip-1", key: "CARD:card-1:2027-03" };

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useInvoiceCheckViewModel(), params);

  expectWithinBudget(
    report("invoice-check"),
    "travel.invoice-check.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useInvoiceCheckViewModel(),
    params,
  );

  expectWithinBudget(
    { commits: commits() },
    "travel.invoice-check.render.mount",
  );
  view.unmount();
});

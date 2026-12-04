import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useMatrixTemplateModalViewModel from "../hooks/useMatrixTemplateModalViewModel";

setupPerf();

const params = { ownerId: "user-id" };

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(useMatrixTemplateModalViewModel, params);

  expectWithinBudget(
    report("matrix-template"),
    "investment.matrix-template.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    useMatrixTemplateModalViewModel,
    params,
  );

  expectWithinBudget(
    { commits: commits() },
    "investment.matrix-template.render.mount",
  );
  view.unmount();
});

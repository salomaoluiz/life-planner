import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useAssetGroupsModalViewModel from "../hooks/useAssetGroupsModalViewModel";

setupPerf();

const params = { assetId: "asset-1" };

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(useAssetGroupsModalViewModel, params);

  expectWithinBudget(
    report("asset-groups"),
    "investment.asset-groups.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    useAssetGroupsModalViewModel,
    params,
  );

  expectWithinBudget(
    { commits: commits() },
    "investment.asset-groups.render.mount",
  );
  view.unmount();
});

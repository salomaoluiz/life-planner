import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import { USER_ID } from "@tests/perf/fixtures/user";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useGroupItemsViewModel from "../modals/GroupItemsModal/hooks/useGroupItemsViewModel";

setupPerf();

const params = { ownerId: USER_ID };

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(useGroupItemsViewModel, params);

  expectWithinBudget(report("group"), "stock.group.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    useGroupItemsViewModel,
    params,
  );

  expectWithinBudget({ commits: commits() }, "stock.group.render.mount");
  view.unmount();
});

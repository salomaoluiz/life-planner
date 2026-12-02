import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import { stockDetail } from "@tests/perf/fixtures/stock";
import { USER_ID } from "@tests/perf/fixtures/user";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useBrandFormViewModel from "../modals/BrandFormModal/hooks/useBrandFormViewModel";

setupPerf();

const params = { itemId: stockDetail.id, ownerId: USER_ID };

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(useBrandFormViewModel, params);

  expectWithinBudget(report("brand"), "stock.brand.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    useBrandFormViewModel,
    params,
  );

  expectWithinBudget({ commits: commits() }, "stock.brand.render.mount");
  view.unmount();
});

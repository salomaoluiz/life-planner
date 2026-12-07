import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import usePlaceCategoryViewModel from "../hooks/usePlaceCategoryViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => usePlaceCategoryViewModel(), {
    ownerId: "owner-1",
    ownerType: "USER",
  });

  expectWithinBudget(
    report("place-category"),
    "travel.place-category.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => usePlaceCategoryViewModel(),
    { ownerId: "owner-1", ownerType: "USER" },
  );

  expectWithinBudget(
    { commits: commits() },
    "travel.place-category.render.mount",
  );
  view.unmount();
});

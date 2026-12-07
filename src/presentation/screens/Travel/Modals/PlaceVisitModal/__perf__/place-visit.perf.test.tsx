import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import usePlaceVisitViewModel from "../hooks/usePlaceVisitViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => usePlaceVisitViewModel(), {
    placeId: "place-1",
    tripId: "trip-1",
  });

  expectWithinBudget(report("place-visit"), "travel.place-visit.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => usePlaceVisitViewModel(),
    { placeId: "place-1", tripId: "trip-1" },
  );

  expectWithinBudget({ commits: commits() }, "travel.place-visit.render.mount");
  view.unmount();
});

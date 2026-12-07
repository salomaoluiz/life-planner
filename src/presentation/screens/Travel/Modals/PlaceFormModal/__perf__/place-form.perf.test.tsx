import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import usePlaceFormViewModel from "../hooks/usePlaceFormViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => usePlaceFormViewModel(), {
    tripId: "trip-1",
  });

  expectWithinBudget(report("place-form"), "travel.place-form.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => usePlaceFormViewModel(),
    { tripId: "trip-1" },
  );

  expectWithinBudget({ commits: commits() }, "travel.place-form.render.mount");
  view.unmount();
});

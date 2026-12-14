import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useDestinationCityViewModel from "../hooks/useDestinationCityViewModel";

setupPerf();

const params = { destinationId: "d-1", tripId: "trip-1" };

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useDestinationCityViewModel(), params);

  expectWithinBudget(
    report("destination-city"),
    "travel.destination-city.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useDestinationCityViewModel(),
    params,
  );

  expectWithinBudget(
    { commits: commits() },
    "travel.destination-city.render.mount",
  );
  view.unmount();
});

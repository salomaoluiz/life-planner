import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useTripWeatherDayViewModel from "../hooks/useTripWeatherDayViewModel";

setupPerf();

const params = { date: "2027-02-12", tripId: "trip-1" };

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useTripWeatherDayViewModel(), params);

  expectWithinBudget(report("weather-day"), "travel.weather-day.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useTripWeatherDayViewModel(),
    params,
  );

  expectWithinBudget({ commits: commits() }, "travel.weather-day.render.mount");
  view.unmount();
});

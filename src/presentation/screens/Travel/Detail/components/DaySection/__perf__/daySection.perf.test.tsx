import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import { TripStatus } from "@domain/entities/travel/TripEntities";
import { tripFixture } from "@screens/Travel/mocks/fixtures";

import useTripDayViewModel from "../../../hooks/useTripDayViewModel";

setupPerf();

const trip = tripFixture({ status: TripStatus.IN_PROGRESS });

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useTripDayViewModel(trip, true), {
    id: "trip-1",
  });

  expectWithinBudget(report("day-section"), "travel.day-section.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useTripDayViewModel(trip, true),
    { id: "trip-1" },
  );

  expectWithinBudget({ commits: commits() }, "travel.day-section.render.mount");
  view.unmount();
});

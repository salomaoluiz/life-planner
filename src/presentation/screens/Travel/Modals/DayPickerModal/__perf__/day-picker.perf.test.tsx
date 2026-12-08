import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useDayPickerViewModel from "../hooks/useDayPickerViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useDayPickerViewModel(), {
    placeId: "place-1",
    tripId: "trip-1",
  });

  expectWithinBudget(report("day-picker"), "travel.day-picker.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useDayPickerViewModel(),
    { placeId: "place-1", tripId: "trip-1" },
  );

  expectWithinBudget({ commits: commits() }, "travel.day-picker.render.mount");
  view.unmount();
});

import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useTripFormViewModel from "../hooks/useTripFormViewModel";

jest.mock("@application/providers/user", () => ({
  useUser: () => ({
    data: { profile: { id: "8a6e0804-2bd0-4672-b79d-d97027f9071a" } },
  }),
}));

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useTripFormViewModel(), { id: "trip-1" });

  expectWithinBudget(report("trip-form"), "travel.trip-form.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useTripFormViewModel(),
    { id: "trip-1" },
  );

  expectWithinBudget({ commits: commits() }, "travel.trip-form.render.mount");
  view.unmount();
});

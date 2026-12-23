import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useRoutineDetailViewModel from "../hooks/useRoutineDetailViewModel";

jest.mock("@application/providers/user", () => ({
  useUser: () => ({
    data: { profile: { id: "8a6e0804-2bd0-4672-b79d-d97027f9071a" } },
  }),
}));

setupPerf();

const params = { id: "routine-1" };

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useRoutineDetailViewModel(), params);

  expectWithinBudget(
    report("routine-detail"),
    "routine.routine-detail.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useRoutineDetailViewModel(),
    params,
  );

  expectWithinBudget(
    { commits: commits() },
    "routine.routine-detail.render.mount",
  );
  view.unmount();
});

import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useNewRoutineViewModel from "../hooks/useNewRoutineViewModel";

jest.mock("@application/providers/user", () => ({
  useUser: () => ({
    data: { profile: { id: "8a6e0804-2bd0-4672-b79d-d97027f9071a" } },
  }),
}));

setupPerf();

const params = {};

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useNewRoutineViewModel(), params);

  expectWithinBudget(report("new-routine"), "routine.new-routine.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useNewRoutineViewModel(),
    params,
  );

  expectWithinBudget(
    { commits: commits() },
    "routine.new-routine.render.mount",
  );
  view.unmount();
});

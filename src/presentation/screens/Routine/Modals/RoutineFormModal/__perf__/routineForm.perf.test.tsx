import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useRoutineFormViewModel from "../hooks/useRoutineFormViewModel";

jest.mock("@application/providers/user", () => ({
  useUser: () => ({
    data: { profile: { id: "8a6e0804-2bd0-4672-b79d-d97027f9071a" } },
  }),
}));

setupPerf();

const params = { id: "routine-1" };

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useRoutineFormViewModel(), params);

  expectWithinBudget(report("routine-form"), "routine.routine-form.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useRoutineFormViewModel(),
    params,
  );

  expectWithinBudget(
    { commits: commits() },
    "routine.routine-form.render.mount",
  );
  view.unmount();
});

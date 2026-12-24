import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useRoutineTaskHistoryViewModel from "../hooks/useRoutineTaskHistoryViewModel";

jest.mock("@application/providers/user", () => ({
  useUser: () => ({
    data: { profile: { id: "8a6e0804-2bd0-4672-b79d-d97027f9071a" } },
  }),
}));

setupPerf();

const params = { taskId: "task-1" };

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useRoutineTaskHistoryViewModel(), params);

  expectWithinBudget(report("task-history"), "routine.task-history.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useRoutineTaskHistoryViewModel(),
    params,
  );

  expectWithinBudget(
    { commits: commits() },
    "routine.task-history.render.mount",
  );
  view.unmount();
});

import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useTaskTurnsViewModel from "../hooks/useTaskTurnsViewModel";

jest.mock("@application/providers/user", () => ({
  useUser: () => ({
    data: { profile: { id: "8a6e0804-2bd0-4672-b79d-d97027f9071a" } },
  }),
}));

setupPerf();

const params = { taskId: "task-1" };

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useTaskTurnsViewModel(), params);

  expectWithinBudget(report("task-turns"), "routine.task-turns.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useTaskTurnsViewModel(),
    params,
  );

  expectWithinBudget({ commits: commits() }, "routine.task-turns.render.mount");
  view.unmount();
});

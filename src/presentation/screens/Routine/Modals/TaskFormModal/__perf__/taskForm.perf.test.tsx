import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useTaskFormViewModel from "../hooks/useTaskFormViewModel";

jest.mock("@application/providers/user", () => ({
  useUser: () => ({
    data: { profile: { id: "8a6e0804-2bd0-4672-b79d-d97027f9071a" } },
  }),
}));

setupPerf();

const params = { id: "task-1", routineId: "routine-1" };

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useTaskFormViewModel(), params);

  expectWithinBudget(report("task-form"), "routine.task-form.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useTaskFormViewModel(),
    params,
  );

  expectWithinBudget({ commits: commits() }, "routine.task-form.render.mount");
  view.unmount();
});

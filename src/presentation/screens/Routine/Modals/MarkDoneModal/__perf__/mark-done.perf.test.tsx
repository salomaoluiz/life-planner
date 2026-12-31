import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useMarkDoneViewModel from "../hooks/useMarkDoneViewModel";

jest.mock("@application/providers/user", () => ({
  useUser: () => ({
    data: { profile: { id: "8a6e0804-2bd0-4672-b79d-d97027f9071a" } },
  }),
}));

setupPerf();

const params = {
  dueDate: "2026-12-21",
  routineId: "routine-1",
  taskId: "task-1",
};

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useMarkDoneViewModel(), params);

  expectWithinBudget(report("mark-done"), "routine.mark-done.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useMarkDoneViewModel(),
    params,
  );

  expectWithinBudget({ commits: commits() }, "routine.mark-done.render.mount");
  view.unmount();
});

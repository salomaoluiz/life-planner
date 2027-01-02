import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useSkipViewModel from "../hooks/useSkipViewModel";

jest.mock("@application/providers/user", () => ({
  useUser: () => ({
    data: { profile: { id: "8a6e0804-2bd0-4672-b79d-d97027f9071a" } },
  }),
}));

setupPerf();

const params = {
  date: "2026-12-21",
  dueDate: "2026-12-21",
  routineId: "routine-1",
  taskId: "task-1",
};

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useSkipViewModel(), params);

  expectWithinBudget(report("skip"), "routine.skip.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useSkipViewModel(),
    params,
  );

  expectWithinBudget({ commits: commits() }, "routine.skip.render.mount");
  view.unmount();
});

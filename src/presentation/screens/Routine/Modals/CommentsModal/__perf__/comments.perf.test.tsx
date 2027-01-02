import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useCommentsViewModel from "../hooks/useCommentsViewModel";

jest.mock("@application/providers/user", () => ({
  useUser: () => ({
    data: {
      profile: { id: "8a6e0804-2bd0-4672-b79d-d97027f9071a", name: "Ana" },
    },
  }),
}));

setupPerf();

const params = { dueDate: "2026-12-21", taskId: "task-1" };

it("SHOULD open within the comments budget", async () => {
  const view = await openScreen(() => useCommentsViewModel(), params);

  expectWithinBudget(report("comments"), "routine.comments.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useCommentsViewModel(),
    params,
  );

  expectWithinBudget({ commits: commits() }, "routine.comments.render.mount");
  view.unmount();
});

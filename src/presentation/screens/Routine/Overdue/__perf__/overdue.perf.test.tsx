import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useRoutineOverdueViewModel from "../hooks/useRoutineOverdueViewModel";

jest.mock("@application/providers/user", () => ({
  useUser: () => ({
    data: { profile: { id: "8a6e0804-2bd0-4672-b79d-d97027f9071a" } },
  }),
}));

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useRoutineOverdueViewModel());

  expectWithinBudget(report("overdue"), "routine.overdue.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(() =>
    useRoutineOverdueViewModel(),
  );

  expectWithinBudget({ commits: commits() }, "routine.overdue.render.mount");
  view.unmount();
});

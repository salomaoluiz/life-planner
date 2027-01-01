import "@tests/perf/mocks";
import { act } from "@tests";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  flush,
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

// Spec 188: the "Recurring expense" card reads the accounts, cards and categories of the owner only while its switch is on.
it("SHOULD open within the request budget WHEN the recurring expense card is on", async () => {
  const view = await openScreen(() => useTaskFormViewModel(), params);

  act(() => view.result.current.onPlanChange({ on: true }));
  await flush();

  expectWithinBudget(
    report("task-form-plan"),
    "routine.task-form.plan.mount.cold",
  );
  view.unmount();
});

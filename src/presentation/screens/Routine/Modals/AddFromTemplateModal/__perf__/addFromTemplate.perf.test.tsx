import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useAddFromTemplateViewModel from "../hooks/useAddFromTemplateViewModel";

jest.mock("@application/providers/user", () => ({
  useUser: () => ({
    data: { profile: { id: "8a6e0804-2bd0-4672-b79d-d97027f9071a" } },
  }),
}));

setupPerf();

const params = { routineId: "routine-1" };

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useAddFromTemplateViewModel(), params);

  expectWithinBudget(report("add-template"), "routine.add-template.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useAddFromTemplateViewModel(),
    params,
  );

  expectWithinBudget(
    { commits: commits() },
    "routine.add-template.render.mount",
  );
  view.unmount();
});

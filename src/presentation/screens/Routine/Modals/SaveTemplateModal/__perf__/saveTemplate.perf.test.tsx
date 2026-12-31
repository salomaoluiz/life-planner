import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useSaveTemplateViewModel from "../hooks/useSaveTemplateViewModel";

jest.mock("@application/providers/user", () => ({
  useUser: () => ({
    data: { profile: { id: "8a6e0804-2bd0-4672-b79d-d97027f9071a" } },
  }),
}));

setupPerf();

const params = { routineId: "routine-1" };

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useSaveTemplateViewModel(), params);

  expectWithinBudget(
    report("save-template"),
    "routine.save-template.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useSaveTemplateViewModel(),
    params,
  );

  expectWithinBudget(
    { commits: commits() },
    "routine.save-template.render.mount",
  );
  view.unmount();
});

import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useTemplatesViewModel from "../hooks/useTemplatesViewModel";

jest.mock("@application/providers/user", () => ({
  useUser: () => ({
    data: { profile: { id: "8a6e0804-2bd0-4672-b79d-d97027f9071a" } },
  }),
}));

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useTemplatesViewModel());

  expectWithinBudget(report("templates"), "routine.templates.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(() =>
    useTemplatesViewModel(),
  );

  expectWithinBudget({ commits: commits() }, "routine.templates.render.mount");
  view.unmount();
});

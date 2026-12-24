import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useTemplateEditViewModel from "../hooks/useTemplateEditViewModel";

setupPerf();

const params = { id: "template-1" };

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useTemplateEditViewModel(), params);

  expectWithinBudget(
    report("template-edit"),
    "routine.template-edit.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useTemplateEditViewModel(),
    params,
  );

  expectWithinBudget(
    { commits: commits() },
    "routine.template-edit.render.mount",
  );
  view.unmount();
});

import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import usePersonReportViewModel from "../hooks/usePersonReportViewModel";

jest.mock("@application/providers/user", () => ({
  useUser: () => ({
    data: { profile: { id: "8a6e0804-2bd0-4672-b79d-d97027f9071a" } },
  }),
}));

setupPerf();

const params = { period: "WEEK", userKey: "user-1" };

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => usePersonReportViewModel(), params);

  expectWithinBudget(
    report("person-report"),
    "routine.person-report.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => usePersonReportViewModel(),
    params,
  );

  expectWithinBudget(
    { commits: commits() },
    "routine.person-report.render.mount",
  );
  view.unmount();
});

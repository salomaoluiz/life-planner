import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useReviewSettingsModalViewModel from "../hooks/useReviewSettingsModalViewModel";

setupPerf();

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(useReviewSettingsModalViewModel, {
    ownerId: "user-id",
  });

  expectWithinBudget(
    report("review-settings"),
    "investment.review-settings.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    useReviewSettingsModalViewModel,
    { ownerId: "user-id" },
  );

  expectWithinBudget(
    { commits: commits() },
    "investment.review-settings.render.mount",
  );
  view.unmount();
});

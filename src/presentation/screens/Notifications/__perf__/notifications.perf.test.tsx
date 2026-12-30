import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useTodaySummaryViewModel from "../containers/TodaySummaryCard/hooks/useTodaySummaryViewModel";
import useNotificationsViewModel from "../hooks/useNotificationsViewModel";
import useNotificationSettingsViewModel from "../Settings/hooks/useNotificationSettingsViewModel";

jest.mock("@application/providers/user", () => ({
  useUser: () => ({ data: { profile: { id: "user-1" } } }),
}));

setupPerf();

// Spec 124: the notice center (list, unread count, preferences, devices).
it("SHOULD open the center within the request budget", async () => {
  const view = await openScreen(useNotificationsViewModel);

  expectWithinBudget(report("notifications"), "notification.center.mount.cold");
  view.unmount();
});

it("SHOULD mount the center within the render budget", async () => {
  const { commits, view } = await countHookCommits(useNotificationsViewModel);

  expectWithinBudget(
    { commits: commits() },
    "notification.center.render.mount",
  );
  view.unmount();
});

it("SHOULD open the settings within the request budget", async () => {
  const view = await openScreen(useNotificationSettingsViewModel);

  expectWithinBudget(
    report("notification-settings"),
    "notification.settings.mount.cold",
  );
  view.unmount();
});

// Spec 131: the "Resumo de hoje" card of the Home reads the first page of the unread notices, nothing else.
it("SHOULD read only the unread notices for the Home card", async () => {
  const view = await openScreen(useTodaySummaryViewModel);

  expectWithinBudget(
    report("today-summary"),
    "notification.todaySummary.mount.cold",
  );
  view.unmount();
});

import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useAttachmentViewerViewModel from "../hooks/useAttachmentViewerViewModel";

setupPerf();

const params = { bookingId: "book-1", id: "att-1", tripId: "trip-1" };

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useAttachmentViewerViewModel(), params);

  expectWithinBudget(
    report("attachment-viewer"),
    "travel.attachment-viewer.mount.cold",
  );
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useAttachmentViewerViewModel(),
    params,
  );

  expectWithinBudget(
    { commits: commits() },
    "travel.attachment-viewer.render.mount",
  );
  view.unmount();
});

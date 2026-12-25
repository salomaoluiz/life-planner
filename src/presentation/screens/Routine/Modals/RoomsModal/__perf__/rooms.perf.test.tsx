import "@tests/perf/mocks";
import { expectWithinBudget } from "@tests/perf/budgets";
import {
  countHookCommits,
  openScreen,
  report,
  setupPerf,
} from "@tests/perf/screen";

import useRoomsViewModel from "../hooks/useRoomsViewModel";

jest.mock("@application/providers/user", () => ({
  useUser: () => ({
    data: { profile: { id: "8a6e0804-2bd0-4672-b79d-d97027f9071a" } },
  }),
}));

setupPerf();

const params = {
  ownerId: "8a6e0804-2bd0-4672-b79d-d97027f9071a",
  ownerType: "USER",
};

it("SHOULD open within the request budget", async () => {
  const view = await openScreen(() => useRoomsViewModel(), params);

  expectWithinBudget(report("rooms"), "routine.rooms.mount.cold");
  view.unmount();
});

it("SHOULD mount within the render budget", async () => {
  const { commits, view } = await countHookCommits(
    () => useRoomsViewModel(),
    params,
  );

  expectWithinBudget({ commits: commits() }, "routine.rooms.render.mount");
  view.unmount();
});

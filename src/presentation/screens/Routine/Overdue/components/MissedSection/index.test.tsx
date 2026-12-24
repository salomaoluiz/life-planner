import { fireEvent, render, screen } from "@tests";

import { overdueVm } from "../../mocks/overdue.mocks";
import MissedSection from "./index";

jest.mock("@presentation/i18n", () => ({
  useLocaleTag: () => "en-US",
  useTranslation: () => ({
    t: (key: string, params?: Record<string, unknown>) =>
      params ? `${key} ${JSON.stringify(params)}` : key,
  }),
}));

it("SHOULD render nothing WHEN nothing was missed", () => {
  const vm = overdueVm({ missed: [], missedCount: 0 });

  render(<MissedSection compact={false} vm={vm} />);

  expect(screen.queryByTestId("routines.overdue.missed.toggle")).toBeNull();
});

it("SHOULD be open on the web AND folded on the phone by default", () => {
  const vm = overdueVm();

  render(<MissedSection compact={false} vm={vm} />);
  expect(
    screen.getByTestId("routines.overdue.missed.walk.2026-12-20"),
  ).toBeTruthy();
  screen.unmount();

  render(<MissedSection compact vm={vm} />);
  expect(
    screen.queryByTestId("routines.overdue.missed.walk.2026-12-20"),
  ).toBeNull();
});

it("SHOULD give a single missed task Skip AND Mark done on the web", () => {
  const vm = overdueVm();

  render(<MissedSection compact={false} vm={vm} />);

  fireEvent.press(
    screen.getByTestId("routines.overdue.missed.walk.2026-12-20.skip"),
  );

  expect(vm.onSkip).toHaveBeenCalledTimes(1);
});

it("SHOULD give a single missed task a menu on the phone AND Skip all to a task with several dates", () => {
  const vm = overdueVm({ missedOpen: true });

  render(<MissedSection compact vm={vm} />);

  expect(
    screen.getByTestId("routines.overdue.item.walk.2026-12-20.menu"),
  ).toBeTruthy();

  fireEvent.press(screen.getByTestId("routines.overdue.missed.dishes.skipAll"));

  expect(vm.onSkipAll).toHaveBeenCalledWith(
    expect.objectContaining({ taskId: "dishes" }),
  );
});

it("SHOULD toggle", () => {
  const vm = overdueVm();

  render(<MissedSection compact={false} vm={vm} />);
  fireEvent.press(screen.getByTestId("routines.overdue.missed.toggle"));

  expect(vm.onToggleMissed).toHaveBeenCalledWith(true);
});

import { act, fireEvent, render, screen } from "@tests";

import { overdueVm } from "../../mocks/overdue.mocks";
import MissedSection from "./index";

jest.mock("@presentation/i18n", () => ({
  useLocaleTag: () => "en-US",
  useTranslation: () => ({
    t: (key: string, params?: Record<string, unknown>) =>
      params ? `${key} ${JSON.stringify(params)}` : key,
  }),
}));

const mockMenu: { props?: Record<string, () => void> } = {};

jest.mock("@screens/Routine/components/OccurrenceMenu", () => {
  const actual = jest.requireActual(
    "@screens/Routine/components/OccurrenceMenu",
  );
  const { createElement } = jest.requireActual("react");

  return {
    __esModule: true,
    default: (props: Record<string, () => void>) => {
      mockMenu.props = props;

      return createElement(actual.default, props);
    },
  };
});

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

it("SHOULD route the phone menu entries of a single missed task to the view model", () => {
  const vm = overdueVm({ missedOpen: true });

  render(<MissedSection compact vm={vm} />);
  fireEvent.press(
    screen.getByTestId("routines.overdue.item.walk.2026-12-20.menu"),
  );
  fireEvent.press(
    screen.getByTestId("routines.overdue.missed.walk.2026-12-20.markDone"),
  );
  fireEvent.press(
    screen.getByTestId("routines.overdue.item.walk.2026-12-20.menu"),
  );
  fireEvent.press(screen.getByTestId("routines.today.menu-skip"));
  fireEvent.press(
    screen.getByTestId("routines.overdue.item.walk.2026-12-20.menu"),
  );
  fireEvent.press(screen.getByTestId("routines.today.menu-mark-by"));
  fireEvent.press(
    screen.getByTestId("routines.overdue.item.walk.2026-12-20.menu"),
  );
  fireEvent.press(screen.getByTestId("routines.today.menu-open-task"));

  expect(vm.onMarkDoneMissed).toHaveBeenCalledTimes(1);
  expect(vm.onSkip).toHaveBeenCalledTimes(1);
  expect(vm.onMarkBy).toHaveBeenCalledTimes(1);
  expect(vm.onOpenTask).toHaveBeenCalledTimes(1);

  const props = mockMenu.props ?? {};

  act(() => {
    props.onChange();
    props.onCancelRequest();
    props.onPass();
    props.onSwap();
    props.onUndo();
    props.onClose();
  });
});

it("SHOULD give no actions to a read only missed task", () => {
  const vm = overdueVm({ missedOpen: true });
  const missed = vm.missed.map((group) => ({
    ...group,
    items: group.items.map((item) => ({ ...item, readOnly: true })),
  }));

  render(<MissedSection compact={false} vm={{ ...vm, missed }} />);

  expect(
    screen.queryByTestId("routines.overdue.missed.walk.2026-12-20.skip"),
  ).toBeNull();
  expect(
    screen.queryByTestId("routines.overdue.missed.dishes.skipAll"),
  ).toBeNull();
});

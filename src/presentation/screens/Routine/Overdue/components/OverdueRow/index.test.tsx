import { act, fireEvent, render, screen } from "@tests";

import {
  buildOverdue,
  overdueItem,
} from "@domain/services/routine/routineOverdueFixtures";

import { overdueVm } from "../../mocks/overdue.mocks";
import OverdueRow from "./index";

jest.mock("@presentation/i18n", () => ({
  useLocaleTag: () => "en-US",
  useTranslation: () => ({
    t: (key: string, params?: Record<string, unknown>) =>
      params ? `${key} ${JSON.stringify(params)}` : key,
  }),
  useTranslationLocale: () => ({ getLocale: () => ({ languageTag: "en-US" }) }),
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

function rowOf(
  overdue = buildOverdue({ overdue: [overdueItem("a", "2026-12-22")] }),
) {
  const vm = overdueVm({}, overdue);

  return { row: vm.groups[0].rows[0], vm };
}

it("SHOULD draw the tag, the meta, the deadline AND the three actions on the web", () => {
  const { row, vm } = rowOf();

  render(<OverdueRow compact={false} row={row} vm={vm} />);

  expect(screen.getByText(row.tag)).toBeTruthy();
  expect(screen.getByText(row.meta)).toBeTruthy();
  expect(screen.getByText(row.deadline)).toBeTruthy();

  fireEvent.press(
    screen.getByTestId("routines.overdue.item.a.2026-12-22.doNow"),
  );
  fireEvent.press(
    screen.getByTestId("routines.overdue.item.a.2026-12-22.skip"),
  );

  expect(vm.onDoNow).toHaveBeenCalledWith(row);
  expect(vm.onSkip).toHaveBeenCalledWith(row.ui);
  expect(
    screen.getByTestId("routines.overdue.item.a.2026-12-22.menu"),
  ).toBeTruthy();
});

it("SHOULD use the short tag AND the short deadline on the phone", () => {
  const { row, vm } = rowOf();

  render(<OverdueRow compact row={row} vm={vm} />);

  expect(screen.getByText(row.tagShort)).toBeTruthy();
  expect(screen.getByText(row.deadlineShort)).toBeTruthy();
  expect(screen.queryByText(row.tag)).toBeNull();
});

it("SHOULD hide the actions WHEN the family is read only", () => {
  const { row, vm } = rowOf();

  render(
    <OverdueRow compact={false} row={{ ...row, readOnly: true }} vm={vm} />,
  );

  expect(
    screen.queryByTestId("routines.overdue.item.a.2026-12-22.doNow"),
  ).toBeNull();
});

it("SHOULD show the alert tag WHEN the task has an alert", () => {
  const { row, vm } = rowOf();

  render(
    <OverdueRow
      compact={false}
      row={{ ...row, alertLabel: "Sam did not do the last 3 times" }}
      vm={vm}
    />,
  );

  expect(screen.getByText("Sam did not do the last 3 times")).toBeTruthy();
});

it("SHOULD route the menu entries to the view model AND leave the unused ones inert", () => {
  const { row, vm } = rowOf();

  render(<OverdueRow compact={false} row={row} vm={vm} />);
  fireEvent.press(
    screen.getByTestId("routines.overdue.item.a.2026-12-22.menu"),
  );
  fireEvent.press(screen.getByTestId("routines.today.menu-mark-by"));
  fireEvent.press(
    screen.getByTestId("routines.overdue.item.a.2026-12-22.menu"),
  );
  fireEvent.press(screen.getByTestId("routines.today.menu-open-task"));

  expect(vm.onMarkBy).toHaveBeenCalledWith(row.ui);
  expect(vm.onOpenTask).toHaveBeenCalledWith(row.ui);

  const props = mockMenu.props ?? {};

  act(() => {
    props.onChange();
    props.onCancelRequest();
    props.onPass();
    props.onSkip();
    props.onSwap();
    props.onUndo();
    props.onClose();
  });

  expect(vm.onChangeOwner).toHaveBeenCalledWith(row.ui);
  expect(vm.onSkip).not.toHaveBeenCalled();
});

it("SHOULD hide the actions of a read only row on the phone", () => {
  const { row, vm } = rowOf();

  render(<OverdueRow compact row={{ ...row, readOnly: true }} vm={vm} />);

  expect(
    screen.queryByTestId("routines.overdue.item.a.2026-12-22.doNow"),
  ).toBeNull();
});

it("SHOULD show the comment badge of an overdue item AND open its conversation (spec 190)", () => {
  const overdue = buildOverdue({ overdue: [overdueItem("a", "2026-12-22")] });
  const { row, vm } = rowOf(overdue);

  row.ui.occurrence.comments = { count: 2, unread: true };
  render(<OverdueRow compact={false} row={row} vm={vm} />);

  fireEvent.press(
    screen.getByTestId("routines.overdue.item.a.2026-12-22.comments"),
  );

  expect(vm.onComments).toHaveBeenCalledWith(row.ui);
});

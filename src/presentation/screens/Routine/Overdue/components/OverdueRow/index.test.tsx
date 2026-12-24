import { fireEvent, render, screen } from "@tests";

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
}));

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

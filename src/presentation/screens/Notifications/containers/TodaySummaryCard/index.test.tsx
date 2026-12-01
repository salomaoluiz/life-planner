import { fireEvent, render, screen } from "@tests";

import useIsWideLayout from "@presentation/hooks/useIsWideLayout";
import { todaySummaryTestIds } from "@screens/Notifications/testIds";

import TodaySummaryCard from "./";
import useTodaySummaryViewModel from "./hooks/useTodaySummaryViewModel";

jest.unmock("@screens/Notifications/containers/TodaySummaryCard");
jest.mock("./hooks/useTodaySummaryViewModel");
jest.mock("@presentation/hooks/useIsWideLayout");

const summary = {
  id: "n-1",
  lines: [
    {
      key: "a",
      label: "Iogurte natural",
      state: "DUE_TODAY",
      value: "vence hoje",
    },
    {
      key: "b",
      label: "Leite integral",
      state: "UPCOMING",
      value: "em 2 dias",
    },
    { key: "c", label: "Conta de luz", state: "OVERDUE", value: "" },
  ],
  more: 3,
  time: "08:00",
  title: "Hoje: 2 itens vencem",
};
const vm = { onDismiss: jest.fn(), onOpen: jest.fn(), summary };

function setup(overrides: Record<string, unknown> = {}, wide = false) {
  jest.mocked(useIsWideLayout).mockReturnValue(wide);
  jest
    .mocked(useTodaySummaryViewModel)
    .mockReturnValue({ ...vm, ...overrides } as never);

  return render(<TodaySummaryCard />);
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD render nothing WHEN there is no summary to show", () => {
  setup({ summary: undefined });

  expect(screen.queryByTestId(todaySummaryTestIds.card)).toBeNull();
});

it("SHOULD show the label, title, lines and the count of the others on mobile, with the X and the button", () => {
  setup();

  expect(screen.getByTestId(todaySummaryTestIds.card)).toBeOnTheScreen();
  expect(screen.getByText("Hoje: 2 itens vencem")).toBeOnTheScreen();
  expect(screen.getByText("Iogurte natural")).toBeOnTheScreen();
  expect(screen.getByText("em 2 dias")).toBeOnTheScreen();
  expect(screen.getByText(/home.todaySummary.more_other/)).toBeOnTheScreen();
  expect(screen.queryByText("home.todaySummary.unread")).toBeNull();

  fireEvent.press(screen.getByTestId(todaySummaryTestIds.open));
  fireEvent.press(screen.getByTestId(todaySummaryTestIds.dismiss));

  expect(vm.onOpen).toHaveBeenCalledTimes(1);
  expect(vm.onDismiss).toHaveBeenCalledTimes(1);
});

it("SHOULD show the helper text AND a Dispensar button in two columns on web/tablet", () => {
  setup({}, true);

  expect(screen.getByText("home.todaySummary.unread")).toBeOnTheScreen();
  expect(screen.getByText("home.todaySummary.dismiss")).toBeOnTheScreen();

  fireEvent.press(screen.getByTestId(todaySummaryTestIds.dismiss));
  fireEvent.press(screen.getByTestId(todaySummaryTestIds.open));

  expect(vm.onDismiss).toHaveBeenCalledTimes(1);
  expect(vm.onOpen).toHaveBeenCalledTimes(1);
});

it("SHOULD not show a count WHEN every item fits in the lines", () => {
  setup({ summary: { ...summary, more: 0 } });

  expect(screen.queryByText(/home.todaySummary.more_other/)).toBeNull();
});

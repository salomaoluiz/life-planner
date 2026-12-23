import { Text } from "react-native";

import { fireEvent, render, screen } from "@tests";

import { BalanceVM } from "@screens/Routine/Balance/hooks";
import {
  balanceFixture,
  ME,
} from "@screens/Routine/Balance/mocks/balance.fixtures";
import { toBalanceUI } from "@screens/Routine/Balance/models/BalanceUIModel";

import BalanceGate from "./";

const t = ((key: string, params?: Record<string, unknown>) =>
  params ? `${key} ${JSON.stringify(params)}` : key) as never;

function setup(overrides: Partial<BalanceVM> = {}) {
  const vm = {
    isError: false,
    isLoading: false,
    onEmptyLink: jest.fn(),
    retry: jest.fn(),
    ui: toBalanceUI(balanceFixture(), { languageTag: "en-US", meId: ME, t }),
    ...overrides,
  } as unknown as BalanceVM;

  render(
    <BalanceGate vm={vm}>
      <Text>content</Text>
    </BalanceGate>,
  );

  return vm;
}

it("SHOULD show the content WHEN the split is loaded", () => {
  setup();

  expect(screen.getByText("content")).toBeOnTheScreen();
});

it("SHOULD show the skeleton WHILE loading", () => {
  setup({ isLoading: true });

  expect(screen.getByTestId("routines.balance.loading")).toBeOnTheScreen();
  expect(screen.queryByText("content")).toBeNull();
});

it("SHOULD show the error with a retry", () => {
  const vm = setup({ isError: true });

  fireEvent.press(screen.getByTestId("routines.balance.error-action"));

  expect(vm.retry).toHaveBeenCalled();
});

it("SHOULD show the empty state with a link to Routines", () => {
  const vm = setup({
    ui: {
      ...toBalanceUI(balanceFixture(), { languageTag: "en-US", meId: ME, t }),
      empty: true,
    },
  });

  expect(screen.getByTestId("routines.balance.empty-title")).toHaveTextContent(
    "routines.balance.empty",
  );
  fireEvent.press(screen.getByTestId("routines.balance.empty-action"));

  expect(vm.onEmptyLink).toHaveBeenCalled();
});

import { fireEvent, hasText, render, screen } from "@tests";

import { useBreakpoint } from "@presentation/theme";

import TokenCreatedModal from "./";
import { TokenCreatedVM, useTokenCreatedViewModel } from "./hooks";
import tokenCreatedTestIds from "./testIds";

jest.mock("./hooks");

function setup(overrides: Partial<TokenCreatedVM> = {}) {
  const vm = viewModel(overrides);
  jest.mocked(useTokenCreatedViewModel).mockReturnValue(vm);

  render(<TokenCreatedModal />);

  return vm;
}

function viewModel(overrides: Partial<TokenCreatedVM> = {}): TokenCreatedVM {
  return {
    copied: false,
    hasToken: true,
    onClose: jest.fn(),
    onCopy: jest.fn(),
    token: "lpt_test_token_value",
    ...overrides,
  };
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(useBreakpoint).mockReturnValue("expanded");
});

it("SHOULD show the token once, the warning, copy AND close", () => {
  const vm = setup();

  expect(screen.getByTestId(tokenCreatedTestIds.sheet)).toBeOnTheScreen();
  expect(hasText("configurations.integrations.createdTitle")).toBe(true);
  expect(screen.getByTestId(tokenCreatedTestIds.warning)).toBeOnTheScreen();
  expect(hasText("configurations.integrations.created")).toBe(true);
  expect(screen.getByTestId(tokenCreatedTestIds.token)).toBeOnTheScreen();
  expect(hasText("lpt_test_token_value")).toBe(true);

  fireEvent.press(screen.getByTestId(tokenCreatedTestIds.copy));
  fireEvent.press(screen.getByTestId(tokenCreatedTestIds.close));

  expect(vm.onCopy).toHaveBeenCalledTimes(1);
  expect(vm.onClose).toHaveBeenCalledTimes(1);
});

it("SHOULD show Copied after copying", () => {
  setup({ copied: true });

  expect(hasText("configurations.integrations.copied")).toBe(true);
  expect(
    screen.getByTestId(tokenCreatedTestIds.copy).props.accessibilityState
      .disabled,
  ).not.toBe(true);
});

it("SHOULD disable Copy WHEN there is no token", () => {
  const vm = setup({ hasToken: false, token: "" });

  fireEvent.press(screen.getByTestId(tokenCreatedTestIds.copy));

  expect(vm.onCopy).not.toHaveBeenCalled();
  expect(
    screen.getByTestId(tokenCreatedTestIds.copy).props.accessibilityState
      .disabled,
  ).toBe(true);
});

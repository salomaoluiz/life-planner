import { fireEvent, hasText, render, screen } from "@tests";

import OwnerDTO from "@application/dto/user/OwnerDTO";
import ApiTokenEntity, {
  ApiTokenScope,
  ApiTokenState,
} from "@domain/entities/apiToken/ApiTokenEntity";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useBreakpoint } from "@presentation/theme";

import Integrations from "./";
import { IntegrationsVM, useIntegrationsViewModel } from "./hooks";
import TokenUIModel from "./models/TokenUIModel";
import integrationsTestIds from "./testIds";

jest.mock("./hooks");
jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: jest.fn(() => ({ bottom: 0, left: 0, right: 0, top: 0 })),
}));

const owners = [
  new OwnerDTO({ id: "user-id", name: "Test User", type: OwnerType.USER }),
];

function token(
  id: string,
  overrides: Partial<ConstructorParameters<typeof ApiTokenEntity>[0]> = {},
) {
  return new TokenUIModel(
    new ApiTokenEntity({
      createdAt: "2026-12-16T15:02:11Z",
      expiresAt: null,
      id,
      lastUsedAt: null,
      name: `Token ${id}`,
      owner: OwnerType.USER,
      ownerId: "user-id",
      ownerName: "Test User",
      prefix: "9fQx",
      scope: ApiTokenScope.FINANCE_INBOX_CREATE,
      state: ApiTokenState.ACTIVE,
      ...overrides,
    }),
    { languageTag: "en-US", owners },
  );
}

const activeToken = token("t1", {
  createdAt: new Date(2026, 11, 10, 12).toISOString(),
  expiresAt: new Date(2027, 11, 10, 12).toISOString(),
  lastUsedAt: new Date(2026, 11, 16, 14, 2).toISOString(),
});
const noAccessToken = token("t2", {
  name: "Automação plano",
  owner: OwnerType.FAMILY,
  ownerId: "family-gone",
  ownerName: null,
  state: ApiTokenState.NO_ACCESS,
});

const handlers = {
  onBackPress: jest.fn(),
  onCreatePress: jest.fn(),
  onRefresh: jest.fn(),
  onRetry: jest.fn(),
  onRevokeCancel: jest.fn(),
  onRevokeConfirm: jest.fn(),
  onRevokePress: jest.fn(),
  onToastHide: jest.fn(),
};

function setup(overrides: Partial<IntegrationsVM> = {}) {
  jest.mocked(useIntegrationsViewModel).mockReturnValue(viewModel(overrides));

  return render(<Integrations />);
}

function viewModel(overrides: Partial<IntegrationsVM> = {}): IntegrationsVM {
  return {
    isEmpty: false,
    isError: false,
    isLoading: false,
    isRefreshing: false,
    isRevoking: false,
    onBackPress: handlers.onBackPress,
    onCreatePress: handlers.onCreatePress,
    onRefresh: handlers.onRefresh,
    onRetry: handlers.onRetry,
    onRevokeCancel: handlers.onRevokeCancel,
    onRevokeConfirm: handlers.onRevokeConfirm,
    onRevokePress: handlers.onRevokePress,
    onToastHide: handlers.onToastHide,
    revokeTargetId: undefined,
    toast: undefined,
    tokens: [activeToken, noAccessToken],
    ...overrides,
  };
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(useBreakpoint).mockReturnValue("expanded");
});

it("SHOULD show the list, the explanation AND the footnote on web", () => {
  setup();

  expect(screen.getByTestId(integrationsTestIds.screen)).toBeOnTheScreen();
  expect(hasText("configurations.integrations.title")).toBe(true);
  expect(hasText("configurations.integrations.explanation")).toBe(true);
  expect(hasText("configurations.integrations.footnote")).toBe(true);
  expect(screen.getByTestId(integrationsTestIds.token("t1"))).toBeOnTheScreen();
  expect(screen.getByTestId(integrationsTestIds.token("t2"))).toBeOnTheScreen();
  expect(hasText("lpt_9fQx…")).toBe(true);
  expect(screen.getByTestId(integrationsTestIds.state("t1"))).toBeOnTheScreen();
  expect(
    screen.getByText("configurations.integrations.state.ACTIVE"),
  ).toBeOnTheScreen();
  expect(
    screen.getByText("configurations.integrations.state.NO_ACCESS"),
  ).toBeOnTheScreen();
  expect(
    screen.getByTestId(integrationsTestIds.noAccess("t2")),
  ).toBeOnTheScreen();
  expect(
    screen.getByText("configurations.integrations.noAccessReason"),
  ).toBeOnTheScreen();
  expect(hasText("configurations.integrations.ownerUnavailable")).toBe(true);
  expect(
    screen.getByText(
      /configurations\.integrations\.expiresUntil.*"label":"configurations\.integrations\.expiryOption\.YEAR_1"/,
    ),
  ).toBeOnTheScreen();
});

it("SHOULD call the list handlers: back, create AND revoke", () => {
  setup();

  fireEvent.press(screen.getByTestId(integrationsTestIds.back));
  fireEvent.press(screen.getByTestId(integrationsTestIds.create));
  fireEvent.press(screen.getByTestId(integrationsTestIds.revoke("t1")));

  expect(handlers.onBackPress).toHaveBeenCalledTimes(1);
  expect(handlers.onCreatePress).toHaveBeenCalledTimes(1);
  expect(handlers.onRevokePress).toHaveBeenCalledWith("t1");
});

it("SHOULD confirm the revoke", () => {
  setup({ revokeTargetId: "t1" });

  expect(
    screen.getByTestId(integrationsTestIds.revokeDialog),
  ).toBeOnTheScreen();
  fireEvent.press(
    screen.getByTestId(`${integrationsTestIds.revokeDialog}-confirm`),
  );
  fireEvent.press(
    screen.getByTestId(`${integrationsTestIds.revokeDialog}-cancel`),
  );

  expect(handlers.onRevokeConfirm).toHaveBeenCalledTimes(1);
  expect(handlers.onRevokeCancel).toHaveBeenCalledTimes(1);
});

it("SHOULD show the empty state with the create action on web", () => {
  setup({ isEmpty: true, tokens: [] });

  expect(screen.getByTestId(integrationsTestIds.empty)).toBeOnTheScreen();
  expect(hasText("configurations.integrations.empty.title")).toBe(true);
  expect(hasText("configurations.integrations.empty.description")).toBe(true);

  fireEvent.press(screen.getByTestId(`${integrationsTestIds.empty}-action`));

  expect(handlers.onCreatePress).toHaveBeenCalledTimes(1);
});

it("SHOULD show the skeletons WHILE loading", () => {
  setup({ isLoading: true, tokens: [] });

  expect(screen.getAllByTestId(integrationsTestIds.skeleton)).toHaveLength(2);
});

it("SHOULD show the error state with a retry", () => {
  setup({ isError: true, tokens: [] });

  expect(screen.getByTestId(integrationsTestIds.error)).toBeOnTheScreen();
  expect(hasText("configurations.integrations.loadError")).toBe(true);
  fireEvent.press(screen.getByTestId(`${integrationsTestIds.error}-action`));

  expect(handlers.onRetry).toHaveBeenCalledTimes(1);
});

it("SHOULD show the toast", () => {
  setup({
    toast: {
      durationMs: 3000,
      messageKey: "configurations.integrations.revoked",
    },
  });

  expect(
    screen.getByText("configurations.integrations.revoked"),
  ).toBeOnTheScreen();
});

it("SHOULD show one column AND the sticky create button on the phone", () => {
  jest.mocked(useBreakpoint).mockReturnValue("compact");
  setup();

  expect(screen.getAllByTestId(integrationsTestIds.create)).toHaveLength(1);
  expect(screen.getByTestId(integrationsTestIds.token("t1"))).toBeOnTheScreen();
  expect(
    screen.getByText("configurations.integrations.state.ACTIVE"),
  ).toBeOnTheScreen();
  expect(
    screen.getByTestId(integrationsTestIds.prefix("t1")),
  ).toBeOnTheScreen();

  fireEvent.press(screen.getByTestId(integrationsTestIds.create));

  expect(handlers.onCreatePress).toHaveBeenCalledTimes(1);
});

it("SHOULD keep the sticky create button on an empty phone screen WITHOUT the empty action", () => {
  jest.mocked(useBreakpoint).mockReturnValue("compact");
  setup({ isEmpty: true, tokens: [] });

  expect(screen.getByTestId(integrationsTestIds.empty)).toBeOnTheScreen();
  expect(
    screen.queryByTestId(`${integrationsTestIds.empty}-action`),
  ).toBeNull();
  expect(screen.getByTestId(integrationsTestIds.create)).toBeOnTheScreen();
});

it("SHOULD hide the sticky button WHILE loading or in error on the phone", () => {
  jest.mocked(useBreakpoint).mockReturnValue("compact");
  setup({ isLoading: true, tokens: [] });
  expect(screen.queryByTestId(integrationsTestIds.create)).toBeNull();

  setup({ isError: true, tokens: [] });
  expect(screen.queryByTestId(integrationsTestIds.create)).toBeNull();
});

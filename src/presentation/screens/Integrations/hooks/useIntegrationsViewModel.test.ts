import { useIsFocused } from "@react-navigation/native";
import { router } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";
import queryName from "@tests/queryName";

import OwnerDTO from "@application/dto/user/OwnerDTO";
import ApiTokenEntity, {
  ApiTokenScope,
  ApiTokenState,
} from "@domain/entities/apiToken/ApiTokenEntity";
import { ApiTokenLimit, GenericError } from "@domain/entities/errors";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import {
  refetchStaleFetcherData,
  useMutation,
  useQuery,
} from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import invalidateApiTokens from "@screens/Config/hooks/invalidateApiTokens";

import useIntegrationsViewModel, {
  fetchApiTokens,
} from "./useIntegrationsViewModel";

jest.mock("@react-navigation/native", () => ({ useIsFocused: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@infrastructure/fetcher", () => ({
  refetchStaleFetcherData: jest.fn(),
  useMutation: jest.fn(),
  useQuery: jest.fn(),
}));
jest.mock("@screens/Config/hooks/invalidateApiTokens");
jest.mock("@application/useCases", () => ({
  useCases: {
    getApiTokensUseCase: { execute: jest.fn(), uniqueName: "apiTokens" },
    getOwnersUseCase: { execute: jest.fn(), uniqueName: "owners" },
    revokeApiTokenUseCase: { execute: jest.fn(), uniqueName: "revoke" },
  },
}));

const { useCases } = jest.requireMock("@application/useCases");

const owners = [
  new OwnerDTO({ id: "user-id", name: "Test User", type: OwnerType.USER }),
];

function token(
  id: string,
  overrides: Partial<ConstructorParameters<typeof ApiTokenEntity>[0]> = {},
) {
  return new ApiTokenEntity({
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
  });
}

const queries = {
  apiTokens: new UseQueryFixture<ApiTokenEntity[]>(),
  owners: new UseQueryFixture<OwnerDTO[]>(),
};
const mutations = {
  revoke: new UseMutationFixture<{ id: string }, void>(),
};

const spies = {
  getApiTokens: jest.mocked(useCases.getApiTokensUseCase.execute),
  invalidateApiTokens: jest.mocked(invalidateApiTokens),
  isFocused: jest.mocked(useIsFocused),
  push: jest.mocked(router.push),
  refetchStale: jest.mocked(refetchStaleFetcherData),
  revokeApiToken: jest.mocked(useCases.revokeApiTokenUseCase.execute),
  useMutation: jest.mocked(useMutation),
  useQuery: jest.mocked(useQuery),
};

beforeEach(() => {
  jest.clearAllMocks();
  queries.apiTokens.reset();
  queries.owners.reset();
  mutations.revoke.reset();
  spies.isFocused.mockReturnValue(false);
  spies.useQuery.mockImplementation(((options: { cacheKey: string[] }) => {
    const name = queryName(options.cacheKey);

    return (name === "apiToken" ? queries.apiTokens : queries.owners).build();
  }) as never);
  spies.useMutation.mockImplementation((() =>
    mutations.revoke.build()) as never);
});

function setup(data: { owners?: OwnerDTO[]; tokens?: ApiTokenEntity[] } = {}) {
  if (data.owners) {
    queries.owners.withData(data.owners);
  }
  if (data.tokens) {
    queries.apiTokens.withData(data.tokens);
  }

  return renderHook(() => useIntegrationsViewModel());
}

it("SHOULD fetch the tokens through the get API tokens use case", async () => {
  spies.getApiTokens.mockResolvedValueOnce([token("a")]);

  expect(await fetchApiTokens()).toEqual([token("a")]);
  expect(spies.getApiTokens).toHaveBeenCalledTimes(1);
});

it("SHOULD key the token query under apiToken list AND load the owners", () => {
  setup({ owners, tokens: [] });

  const keys = spies.useQuery.mock.calls.map(([options]) => options.cacheKey);

  expect(keys).toContainEqual(["apiToken", "list"]);
  expect(keys).toContainEqual(["owners"]);
});

it("SHOULD be loading WHILE there is no data AND no error", () => {
  const { result } = setup();

  expect(result.current.isLoading).toBe(true);
  expect(result.current.isError).toBe(false);
  expect(result.current.isEmpty).toBe(false);
  expect(result.current.tokens).toEqual([]);
});

it("SHOULD map the tokens AND flag the empty state", () => {
  const loaded = setup({
    owners,
    tokens: [token("a"), token("b")],
  }).result.current;

  expect(loaded.isLoading).toBe(false);
  expect(loaded.isEmpty).toBe(false);
  expect(loaded.tokens.map((item) => item.id)).toEqual(["a", "b"]);
  expect(loaded.tokens[0].ownerText).toBe("Test User");

  queries.apiTokens.withData([]);
  expect(setup({ owners }).result.current.isEmpty).toBe(true);
});

it("SHOULD flag an error AND retry the tokens query", async () => {
  queries.apiTokens.withError();
  const { result } = setup({ owners });

  expect(result.current.isError).toBe(true);
  expect(result.current.isLoading).toBe(false);

  await act(async () => {
    await result.current.onRetry();
  });

  expect(queries.apiTokens.value.refetch).toHaveBeenCalledTimes(1);
});

it("SHOULD keep the tokens WHEN a background refetch fails AND expose refreshing", () => {
  queries.apiTokens.withData([token("a")]).withError(new GenericError());
  const withError = setup({ owners }).result.current;

  expect(withError.isError).toBe(false);
  expect(withError.tokens).toHaveLength(1);

  queries.apiTokens.withData([token("a")]).withIsFetching(true);
  expect(setup({ owners }).result.current.isRefreshing).toBe(true);
});

it("SHOULD refresh on pull to refresh", async () => {
  const { result } = setup({ owners, tokens: [token("a")] });

  await act(async () => {
    await result.current.onRefresh();
  });

  expect(queries.apiTokens.value.refetch).toHaveBeenCalledTimes(1);
});

it("SHOULD refetch only the stale owner AND token queries WHEN focused", () => {
  spies.isFocused.mockReturnValue(true);
  setup({ owners, tokens: [] });

  expect(spies.refetchStale).toHaveBeenCalledWith([["owners"], ["apiToken"]]);
});

it("SHOULD not refetch WHEN not focused", () => {
  setup();

  expect(spies.refetchStale).not.toHaveBeenCalled();
});

it("SHOULD navigate back to Settings AND open the create modal", () => {
  const { result } = setup({ owners, tokens: [] });

  result.current.onBackPress();
  result.current.onCreatePress();

  expect(spies.push).toHaveBeenCalledWith("/settings");
  expect(modalNavigation.openModal).toHaveBeenCalledWith("api_token_create");
});

describe("revoke", () => {
  it("SHOULD open the confirmation AND revoke on confirm", () => {
    const { result } = setup({ owners, tokens: [token("a")] });

    act(() => result.current.onRevokePress("a"));
    expect(result.current.revokeTargetId).toBe("a");

    act(() => result.current.onRevokeConfirm());
    expect(spies.revokeApiToken).not.toHaveBeenCalled();
    expect(mutations.revoke.value.mutate).toHaveBeenCalledWith({ id: "a" });
  });

  it("SHOULD ignore confirm WHEN nothing is selected", () => {
    const { result } = setup({ owners, tokens: [token("a")] });

    act(() => result.current.onRevokeConfirm());

    expect(mutations.revoke.value.mutate).not.toHaveBeenCalled();
  });

  it("SHOULD cancel the confirmation AND ignore cancel while fetching", () => {
    const { result } = setup({ owners, tokens: [token("a")] });

    act(() => result.current.onRevokePress("a"));
    act(() => result.current.onRevokeCancel());
    expect(result.current.revokeTargetId).toBeUndefined();

    mutations.revoke.withIsFetching(true);
    const fetching = setup({ owners, tokens: [token("a")] });
    act(() => fetching.result.current.onRevokePress("a"));
    act(() => fetching.result.current.onRevokeCancel());
    expect(fetching.result.current.revokeTargetId).toBe("a");
    expect(fetching.result.current.isRevoking).toBe(true);
    act(() => fetching.result.current.onRevokeConfirm());
    expect(mutations.revoke.value.mutate).not.toHaveBeenCalled();
  });

  it("SHOULD invalidate the tokens AND show a toast WHEN revoke succeeds", () => {
    mutations.revoke.withStatus("success");
    const { result } = setup({ owners, tokens: [token("a")] });

    expect(spies.invalidateApiTokens).toHaveBeenCalledTimes(1);
    expect(result.current.revokeTargetId).toBeUndefined();
    expect(result.current.toast).toEqual({
      durationMs: 3000,
      messageKey: "configurations.integrations.revoked",
    });

    act(() => result.current.onToastHide());
    expect(result.current.toast).toBeUndefined();
  });

  it("SHOULD close the confirmation AND show the mapped error WHEN revoke fails", () => {
    mutations.revoke.withError(new ApiTokenLimit());
    const { result } = setup({ owners, tokens: [token("a")] });

    expect(result.current.revokeTargetId).toBeUndefined();
    expect(result.current.toast).toEqual({
      durationMs: 3000,
      messageKey: "configurations.integrations.errors.tokenLimit",
    });
    expect(spies.invalidateApiTokens).not.toHaveBeenCalled();
  });
});

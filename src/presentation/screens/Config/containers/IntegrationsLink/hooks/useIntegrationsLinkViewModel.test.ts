import { renderHook } from "@tests";

import ApiTokenEntity, {
  ApiTokenScope,
  ApiTokenState,
} from "@domain/entities/apiToken/ApiTokenEntity";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";

import useIntegrationsLinkViewModel, {
  fetchApiTokens,
} from "./useIntegrationsLinkViewModel";

jest.mock("@application/useCases", () => ({
  useCases: {
    getApiTokensUseCase: {
      execute: jest.fn(),
      uniqueName: "apiToken.get_api_tokens_use_case",
    },
  },
}));

jest.mock("@infrastructure/fetcher", () => ({
  useQuery: jest.fn(),
}));

const { useCases } = jest.requireMock("@application/useCases");

function token(id: string) {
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
  });
}

const query = new UseQueryFixture<ApiTokenEntity[]>();
const spies = {
  getTokens: jest.mocked(useCases.getApiTokensUseCase.execute),
  useQuery: jest.mocked(useQuery),
};

beforeEach(() => {
  jest.clearAllMocks();
  query.reset();
  spies.useQuery.mockImplementation((() => query.build()) as never);
});

it("SHOULD fetch the tokens through the get API tokens use case", async () => {
  spies.getTokens.mockResolvedValueOnce([token("a")]);

  expect(await fetchApiTokens()).toEqual([token("a")]);
  expect(spies.getTokens).toHaveBeenCalledTimes(1);
});

it("SHOULD share the API token list cache key AND count the tokens", () => {
  query.withData([token("a"), token("b")]);

  const { result } = renderHook(() => useIntegrationsLinkViewModel());

  expect(spies.useQuery).toHaveBeenCalledWith(
    expect.objectContaining({ cacheKey: ["apiToken", "list"] }),
  );
  expect(result.current.count).toBe(2);
  expect(result.current.hasTokens).toBe(true);
});

it("SHOULD hide the chip WHILE there are no tokens or no data", () => {
  query.withData([]);
  expect(
    renderHook(() => useIntegrationsLinkViewModel()).result.current,
  ).toEqual({ count: 0, hasTokens: false });

  query.reset();
  expect(
    renderHook(() => useIntegrationsLinkViewModel()).result.current,
  ).toEqual({ count: 0, hasTokens: false });
});

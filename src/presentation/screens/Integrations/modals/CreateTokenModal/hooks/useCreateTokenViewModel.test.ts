import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import OwnerDTO from "@application/dto/user/OwnerDTO";
import ApiTokenEntity, {
  ApiTokenExpiryIn,
  ApiTokenScope,
  ApiTokenState,
  CreatedApiTokenEntity,
} from "@domain/entities/apiToken/ApiTokenEntity";
import {
  ApiTokenLimit,
  ApiTokenOwnerArchived,
  GenericError,
} from "@domain/entities/errors";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import useOwners from "@presentation/hooks/useOwners";
import invalidateApiTokens from "@screens/Config/hooks/invalidateApiTokens";
import {
  clearPendingCreatedToken,
  getPendingCreatedToken,
} from "@screens/Integrations/modals/createdTokenStore";

import useCreateTokenViewModel, {
  isExpiryChoice,
  NAME_MAX_LENGTH,
} from "./useCreateTokenViewModel";

jest.mock("@infrastructure/fetcher", () => ({
  useMutation: jest.fn(),
  useQuery: jest.fn().mockReturnValue({ data: [] }),
}));
jest.mock("@presentation/hooks/useOwners", () => ({
  __esModule: true,
  default: jest.fn(),
}));
jest.mock("@screens/Config/hooks/invalidateApiTokens");
jest.mock("@application/useCases", () => ({
  useCases: {
    createApiTokenUseCase: { execute: jest.fn(), uniqueName: "create" },
    getOwnersUseCase: { execute: jest.fn(), uniqueName: "owners" },
  },
}));

const owners = [
  new OwnerDTO({ id: "user-id", name: "Test User", type: OwnerType.USER }),
  new OwnerDTO({ id: "family-1", name: "Silva", type: OwnerType.FAMILY }),
  new OwnerDTO({
    archived: true,
    id: "family-old",
    name: "Old Family",
    type: OwnerType.FAMILY,
  }),
];

function createdToken(): CreatedApiTokenEntity {
  return {
    item: new ApiTokenEntity({
      createdAt: "2026-12-16T15:02:11Z",
      expiresAt: null,
      id: "token-1",
      lastUsedAt: null,
      name: "iPhone Carteira",
      owner: OwnerType.USER,
      ownerId: "user-id",
      ownerName: "Test User",
      prefix: "9fQx",
      scope: ApiTokenScope.FINANCE_INBOX_CREATE,
      state: ApiTokenState.ACTIVE,
    }),
    token: "lpt_test_token_value",
  };
}

const create = new UseMutationFixture<
  Record<string, unknown>,
  CreatedApiTokenEntity
>();
const spies = {
  invalidateApiTokens: jest.mocked(invalidateApiTokens),
  useMutation: jest.mocked(useMutation),
};

beforeEach(() => {
  jest.clearAllMocks();
  create.reset();
  clearPendingCreatedToken();
  jest.mocked(useOwners).mockReturnValue({
    data: owners,
    error: null,
    isFetching: false,
    refetch: jest.fn(),
    status: "success",
  } as never);
  spies.useMutation.mockImplementation((() => create.build()) as never);
});

afterEach(() => {
  clearPendingCreatedToken();
});

function setup() {
  return renderHook(() => useCreateTokenViewModel());
}

it("SHOULD start on the personal owner, NEVER expiry AND the single scope with the active owners only", () => {
  const { result } = setup();

  expect(result.current.name).toBe("");
  expect(result.current.selectedOwnerId).toBe("user-id");
  expect(result.current.ownerChoices.map((choice) => choice.value)).toEqual([
    "user-id",
    "family-1",
  ]);
  expect(result.current.expiry).toBe(ApiTokenExpiryIn.NEVER);
  expect(result.current.expiryOptions).toEqual([
    ApiTokenExpiryIn.NEVER,
    ApiTokenExpiryIn.DAYS_90,
    ApiTokenExpiryIn.YEAR_1,
  ]);
  expect(result.current.scope).toBe(ApiTokenScope.FINANCE_INBOX_CREATE);
  expect(result.current.canSubmit).toBe(false);
  expect(result.current.nameErrorKey).toBeUndefined();
});

it("SHOULD validate the name (1 to 60 characters) AND not create an empty one", () => {
  const { result } = setup();

  act(() => result.current.onSubmit());
  expect(result.current.nameErrorKey).toBe(
    "configurations.integrations.errors.name",
  );
  expect(create.value.mutate).not.toHaveBeenCalled();

  act(() => result.current.onNameChange("   "));
  expect(result.current.canSubmit).toBe(false);

  act(() => result.current.onNameChange("a".repeat(NAME_MAX_LENGTH + 1)));
  expect(result.current.canSubmit).toBe(false);

  act(() => result.current.onNameChange(`  ${"a".repeat(NAME_MAX_LENGTH)}  `));
  expect(result.current.canSubmit).toBe(true);
  expect(result.current.nameErrorKey).toBeUndefined();
});

it("SHOULD create a token with the trimmed name, owner, scope AND expiry", () => {
  const { result } = setup();

  act(() => result.current.onNameChange("  iPhone Carteira  "));
  act(() => result.current.onOwnerChange("family-1"));
  act(() => result.current.onExpiryChange(ApiTokenExpiryIn.DAYS_90));
  act(() => result.current.onSubmit());

  expect(create.value.mutate).toHaveBeenCalledWith({
    expiresIn: ApiTokenExpiryIn.DAYS_90,
    name: "iPhone Carteira",
    ownerId: "family-1",
    scope: ApiTokenScope.FINANCE_INBOX_CREATE,
  });
});

it("SHOULD ignore an unknown expiry choice", () => {
  const { result } = setup();

  act(() => result.current.onExpiryChange("bogus"));

  expect(result.current.expiry).toBe(ApiTokenExpiryIn.NEVER);
  expect(isExpiryChoice("YEAR_1")).toBe(true);
  expect(isExpiryChoice("bogus")).toBe(false);
});

it("SHOULD require an owner WHEN there are no active owners", () => {
  jest.mocked(useOwners).mockReturnValue({
    data: [],
    error: null,
    isFetching: false,
    refetch: jest.fn(),
    status: "success",
  } as never);
  const { result } = setup();

  act(() => result.current.onNameChange("iPhone Carteira"));
  expect(result.current.canSubmit).toBe(false);
  act(() => result.current.onSubmit());

  expect(result.current.ownerErrorKey).toBe(
    "configurations.integrations.errors.owner",
  );
  expect(create.value.mutate).not.toHaveBeenCalled();
});

it.each([
  [new ApiTokenLimit(), "configurations.integrations.errors.tokenLimit"],
  [
    new ApiTokenOwnerArchived(),
    "configurations.integrations.errors.ownerArchived",
  ],
  [new GenericError(), "configurations.integrations.errors.generic"],
])("SHOULD show the mapped create error %#", (error, key) => {
  create.withError(error as GenericError);

  const { result } = setup();

  expect(result.current.formErrorKey).toBe(key);
});

it("SHOULD expose the saving state", () => {
  create.withIsFetching(true);

  const { result } = setup();

  expect(result.current.isSaving).toBe(true);
});

it("SHOULD hand the created token to the result modal, invalidate the list AND replace the modal", () => {
  const created = createdToken();
  create.withData(created).withStatus("success");

  setup();

  expect(getPendingCreatedToken()).toEqual(created);
  expect(spies.invalidateApiTokens).toHaveBeenCalledTimes(1);
  expect(create.value.reset).toHaveBeenCalledTimes(1);
  expect(modalNavigation.replaceModal).toHaveBeenCalledWith(
    "api_token_created",
  );
});

it("SHOULD close with the sheet close action", () => {
  const { result } = setup();

  act(() => result.current.onClose());

  expect(modalNavigation.closeModal).toHaveBeenCalledTimes(1);
});

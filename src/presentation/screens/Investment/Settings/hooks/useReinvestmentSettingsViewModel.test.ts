import { useIsFocused } from "@react-navigation/native";

import { act, renderHook } from "@tests";

import AccountDTO from "@application/dto/financial/AccountDTO";
import CategoryDTO from "@application/dto/financial/CategoryDTO";
import OwnerDTO from "@application/dto/user/OwnerDTO";
import { financeKeys } from "@application/queryKeys/financeKeys";
import { investmentKeys } from "@application/queryKeys/investmentKeys";
import { useCases } from "@application/useCases";
import { ReinvestmentInvalidCategory } from "@domain/entities/errors";
import { CategoryType } from "@domain/entities/financial/CategoryEntity";
import InvestmentReinvestmentSettingsEntity from "@domain/entities/investment/InvestmentReinvestmentSettingsEntity";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import {
  invalidateFetcherData,
  refetchStaleFetcherData,
  useMutation,
  useQueries,
  useQuery,
} from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import useOwners from "@presentation/hooks/useOwners";
import { formatMoney } from "@screens/Investment/models/format";

import useReinvestmentSettingsViewModel from "./useReinvestmentSettingsViewModel";

const mockOpenModal = jest.fn();

jest.mock("@react-navigation/native", () => ({ useIsFocused: jest.fn() }));
jest.mock("@infrastructure/fetcher", () => ({
  invalidateFetcherData: jest.fn(),
  refetchStaleFetcherData: jest.fn(),
  useMutation: jest.fn(),
  useQueries: jest.fn(),
  useQuery: jest.fn(),
}));
jest.mock("@presentation/hooks/useOwners", () => ({
  __esModule: true,
  default: jest.fn(),
}));
jest.mock("@screens/Navigation/hooks/useModalNavigation", () => ({
  __esModule: true,
  default: () => ({ openModal: mockOpenModal }),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    getFinancialAccountsUseCase: { execute: jest.fn(), uniqueName: "accounts" },
    getFinancialCategoriesUseCase: {
      execute: jest.fn(),
      uniqueName: "categories",
    },
    getInvestmentReinvestmentSettingsUseCase: {
      execute: jest.fn(),
      uniqueName: "getSettings",
    },
    setInvestmentReinvestmentSettingsUseCase: {
      execute: jest.fn(),
      uniqueName: "setSettings",
    },
  },
}));

const person = new OwnerDTO({
  id: "user-id",
  name: "Test User",
  type: OwnerType.USER,
});
const family = new OwnerDTO({
  id: "family-1",
  name: "Silva",
  type: OwnerType.FAMILY,
});
const archivedFamily = new OwnerDTO({
  archived: true,
  id: "family-old",
  name: "Old Family",
  type: OwnerType.FAMILY,
});

const categories = [
  new CategoryDTO({
    icon: "cart-outline",
    id: "cat-1",
    name: "Groceries",
    owner: "USER",
    ownerId: "user-id",
    type: CategoryType.EXPENSE,
  }),
  new CategoryDTO({
    icon: "cash",
    id: "cat-2",
    name: "Reinvestment",
    owner: "USER",
    ownerId: "user-id",
    type: CategoryType.EXPENSE,
  }),
  new CategoryDTO({
    icon: "cash",
    id: "cat-archived",
    name: "Old",
    owner: "USER",
    ownerId: "user-id",
    status: "ARCHIVED",
    type: CategoryType.EXPENSE,
  }),
  new CategoryDTO({
    icon: "cash",
    id: "cat-income",
    name: "Salary",
    owner: "USER",
    ownerId: "user-id",
    type: CategoryType.INCOME,
  }),
  new CategoryDTO({
    icon: "food",
    id: "cat-family",
    name: "Food",
    owner: "FAMILY",
    ownerId: "family-1",
    scope: "FAMILY",
    type: CategoryType.EXPENSE,
  }),
  new CategoryDTO({
    icon: "shape",
    id: "cat-all",
    name: "All Shared",
    owner: "USER",
    ownerId: "user-id",
    scope: "ALL",
    scopeOwnerIds: ["user-id", "family-1"],
    type: CategoryType.EXPENSE,
  }),
];

const accounts = [
  new AccountDTO({
    balance: 0,
    icon: "bank",
    id: "acc-1",
    name: "Checking",
    owner: "USER",
    ownerId: "user-id",
    status: "ACTIVE",
  }),
  new AccountDTO({
    balance: 0,
    icon: "bank",
    id: "acc-2",
    name: "Savings",
    owner: "USER",
    ownerId: "user-id",
    status: "ACTIVE",
  }),
  new AccountDTO({
    balance: 0,
    icon: "bank",
    id: "acc-archived",
    name: "Old account",
    owner: "USER",
    ownerId: "user-id",
    status: "ARCHIVED",
  }),
  new AccountDTO({
    balance: 0,
    icon: "bank",
    id: "acc-family",
    name: "Family account",
    owner: "FAMILY",
    ownerId: "family-1",
    status: "ACTIVE",
  }),
];

function settings(
  overrides: Partial<
    ConstructorParameters<typeof InvestmentReinvestmentSettingsEntity>[0]
  > = {},
) {
  return new InvestmentReinvestmentSettingsEntity({
    accountId: null,
    categoryId: "cat-1",
    enabled: false,
    owner: OwnerType.USER,
    ownerId: "user-id",
    preview: {
      amountCents: 30000,
      missingFxCount: 0,
      month: "2026-12",
      receivedCents: 28430,
    },
    ...overrides,
  });
}

function settingsResult(
  ownerId: string,
  data?: InvestmentReinvestmentSettingsEntity,
) {
  return {
    cacheKey: investmentKeys.reinvestmentSettings(ownerId),
    data,
    error: null,
    isFetching: false,
    refetch: jest.fn(),
    status: data ? ("success" as const) : ("pending" as const),
  };
}

const ownersQuery = new UseQueryFixture<OwnerDTO[]>();
const categoriesQuery = new UseQueryFixture<CategoryDTO[]>();
const accountsQuery = new UseQueryFixture<AccountDTO[]>();
const mutation = new UseMutationFixture();

let settingsResults: ReturnType<typeof settingsResult>[] = [];

beforeEach(() => {
  jest.clearAllMocks();
  ownersQuery.reset().withData([person, family, archivedFamily]);
  categoriesQuery.reset().withData(categories);
  accountsQuery.reset().withData(accounts);
  mutation.reset();
  jest.mocked(useIsFocused).mockReturnValue(true);
  jest.mocked(useOwners).mockImplementation(() => ownersQuery.build() as never);
  jest.mocked(useQuery).mockImplementation(((props: { cacheKey: string[] }) => {
    if (props.cacheKey[1] === "categories") {
      return categoriesQuery.build();
    }

    return accountsQuery.build();
  }) as never);
  settingsResults = [
    settingsResult("user-id", settings({ enabled: true })),
    settingsResult(
      "family-1",
      settings({
        categoryId: null,
        enabled: false,
        owner: OwnerType.FAMILY,
        ownerId: "family-1",
      }),
    ),
    settingsResult(
      "family-old",
      settings({
        enabled: true,
        owner: OwnerType.FAMILY,
        ownerId: "family-old",
      }),
    ),
  ];
  jest.mocked(useQueries).mockImplementation((() => settingsResults) as never);
  jest
    .mocked(useMutation)
    .mockImplementation((() => mutation.build()) as never);
});

describe("useReinvestmentSettingsViewModel", () => {
  it("SHOULD read the owners, the categories, the accounts AND one settings query per owner", async () => {
    renderHook(() => useReinvestmentSettingsViewModel());

    expect(useOwners).toHaveBeenCalledTimes(1);
    const queries = jest.mocked(useQuery).mock.calls.map(([props]) => props);
    const categoriesProps = queries.find(
      (props) => props.cacheKey[1] === "categories",
    )!;
    const accountsProps = queries.find(
      (props) => props.cacheKey[1] === "accounts",
    )!;

    expect(categoriesProps.cacheKey).toEqual(financeKeys.categories.raw());
    expect(categoriesProps.enabled).toBe(true);
    await categoriesProps.fetch();
    expect(useCases.getFinancialCategoriesUseCase.execute).toHaveBeenCalledWith(
      ["user-id", "family-1", "family-old"],
    );

    expect(accountsProps.cacheKey).toEqual(financeKeys.accounts.raw());
    await accountsProps.fetch();
    expect(useCases.getFinancialAccountsUseCase.execute).toHaveBeenCalledWith([
      "user-id",
      "family-1",
      "family-old",
    ]);

    const settingsProps = jest.mocked(useQueries).mock.calls[0][0];
    expect(settingsProps.queries).toHaveLength(3);
    settingsProps.queries.forEach((query, index) => {
      const owner = [person, family, archivedFamily][index];

      expect(query.cacheKey).toEqual(
        investmentKeys.reinvestmentSettings(owner.id),
      );
      expect(query.enabled).toBe(true);
    });
    await settingsProps.queries[1].fetch();
    expect(
      useCases.getInvestmentReinvestmentSettingsUseCase.execute,
    ).toHaveBeenCalledWith({ ownerId: "family-1" });
  });

  it("SHOULD refresh the stale categories AND accounts WHEN the screen regains focus", () => {
    renderHook(() => useReinvestmentSettingsViewModel());

    expect(refetchStaleFetcherData).toHaveBeenCalledWith([
      financeKeys.categories.all(),
      financeKeys.accounts.all(),
    ]);

    jest.mocked(useIsFocused).mockReturnValue(false);
    renderHook(() => useReinvestmentSettingsViewModel());
    expect(refetchStaleFetcherData).toHaveBeenCalledTimes(1);
  });

  it("SHOULD build one block per owner with its kind, read-only flag, categories AND accounts", () => {
    const { result } = renderHook(() => useReinvestmentSettingsViewModel());
    const [personal, familyItem, archived] = result.current.owners;

    expect(result.current.owners).toHaveLength(3);
    expect(personal).toMatchObject({
      accountId: null,
      accounts: [
        { id: "acc-1", name: "Checking" },
        { id: "acc-2", name: "Savings" },
      ],
      canCreateCategory: false,
      categoryId: "cat-1",
      enabled: true,
      missingFxCount: 0,
      ownerKindKey: "investment.settings.reinvestment.kind.personal",
      ownerName: "Test User",
      previewAmountText: formatMoney(30000, "BRL", "en-US"),
      previewReceivedText: formatMoney(28430, "BRL", "en-US"),
      readOnly: false,
    });
    expect(personal.categoryNodes.map((node) => node.id).sort()).toEqual([
      "cat-1",
      "cat-2",
      "cat-all",
    ]);
    expect(familyItem).toMatchObject({
      accounts: [{ id: "acc-family", name: "Family account" }],
      canCreateCategory: true,
      categoryId: null,
      enabled: false,
      ownerKindKey: "investment.settings.reinvestment.kind.family",
      readOnly: false,
    });
    expect(familyItem.categoryNodes.map((node) => node.id).sort()).toEqual([
      "cat-all",
      "cat-family",
    ]);
    expect(archived).toMatchObject({
      disabled: true,
      readOnly: true,
    });
  });

  it("SHOULD pass the missing FX count AND the archived family read-only", () => {
    settingsResults[0] = settingsResult(
      "user-id",
      settings({
        enabled: true,
        preview: {
          amountCents: 30000,
          missingFxCount: 2,
          month: "2026-12",
          receivedCents: 28430,
        },
      }),
    );
    const { result } = renderHook(() => useReinvestmentSettingsViewModel());

    expect(result.current.owners[0].missingFxCount).toBe(2);
    expect(result.current.owners[2].readOnly).toBe(true);
  });

  it("SHOULD save the switch with the current defaults AND show it at once", () => {
    const { result } = renderHook(() => useReinvestmentSettingsViewModel());

    act(() => result.current.onToggle("family-1", true));

    expect(mutation.value.mutate).toHaveBeenCalledWith({
      accountId: null,
      categoryId: null,
      enabled: true,
      ownerId: "family-1",
    });
    expect(result.current.owners[1].enabled).toBe(true);
  });

  it("SHOULD save category AND account changes at once, mapping the none option to null", () => {
    const { result } = renderHook(() => useReinvestmentSettingsViewModel());

    act(() => result.current.onCategoryChange("user-id", "cat-2"));
    expect(mutation.value.mutate).toHaveBeenLastCalledWith({
      accountId: null,
      categoryId: "cat-2",
      enabled: true,
      ownerId: "user-id",
    });

    act(() => result.current.onAccountChange("user-id", "acc-2"));
    expect(mutation.value.mutate).toHaveBeenLastCalledWith({
      accountId: "acc-2",
      categoryId: "cat-2",
      enabled: true,
      ownerId: "user-id",
    });

    act(() => result.current.onAccountChange("user-id", ""));
    expect(mutation.value.mutate).toHaveBeenLastCalledWith({
      accountId: null,
      categoryId: "cat-2",
      enabled: true,
      ownerId: "user-id",
    });
  });

  it("SHOULD ignore a change that keeps the saved value", () => {
    const { result } = renderHook(() => useReinvestmentSettingsViewModel());

    act(() => result.current.onToggle("user-id", true));
    act(() => result.current.onCategoryChange("user-id", "cat-1"));
    act(() => result.current.onAccountChange("user-id", ""));

    expect(mutation.value.mutate).not.toHaveBeenCalled();
  });

  it("SHOULD ignore changes of an archived family OR while a save runs", () => {
    const first = renderHook(() => useReinvestmentSettingsViewModel());

    act(() => first.result.current.onToggle("family-old", false));
    expect(mutation.value.mutate).not.toHaveBeenCalled();

    mutation.reset().withIsFetching(true);
    const second = renderHook(() => useReinvestmentSettingsViewModel());

    act(() => second.result.current.onToggle("family-1", true));
    expect(mutation.value.mutate).not.toHaveBeenCalled();
    expect(second.result.current.owners[1].disabled).toBe(true);
  });

  it("SHOULD invalidate the owner settings AND the inbox AFTER a save AND clear the draft", async () => {
    const { rerender, result } = renderHook(() =>
      useReinvestmentSettingsViewModel(),
    );

    act(() => result.current.onToggle("family-1", true));
    mutation.withStatus("success");
    await act(async () => {
      rerender({});
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(invalidateFetcherData).toHaveBeenCalledWith(
      investmentKeys.reinvestmentSettings("family-1"),
    );
    expect(invalidateFetcherData).toHaveBeenCalledWith(financeKeys.inbox.all());
    expect(result.current.owners[1].enabled).toBe(false);
    expect(mutation.value.reset).toHaveBeenCalled();
  });

  it("SHOULD revert the switch AND show the mapped error WHEN the save fails", () => {
    const { rerender, result } = renderHook(() =>
      useReinvestmentSettingsViewModel(),
    );

    act(() => result.current.onToggle("user-id", false));
    expect(result.current.owners[0].enabled).toBe(false);

    mutation.withError(new ReinvestmentInvalidCategory());
    act(() => rerender({}));

    expect(result.current.owners[0].enabled).toBe(true);
    expect(result.current.toast).toEqual({
      messageKey: "investment.settings.reinvestment.errors.invalidCategory",
    });
    expect(mutation.value.reset).toHaveBeenCalled();

    act(() => result.current.onToastHide());
    expect(result.current.toast).toBeUndefined();
  });

  it("SHOULD open the create category modal prefilled AND pick the created category", () => {
    const { rerender, result } = renderHook(() =>
      useReinvestmentSettingsViewModel(),
    );

    act(() => result.current.onCreateCategory("family-1", "Reinvestment"));
    expect(mockOpenModal).toHaveBeenCalledWith("add_new_category", {
      name: "Reinvestment",
      ownerId: "family-1",
      type: "EXPENSE",
    });

    categoriesQuery.withData([
      ...categories,
      new CategoryDTO({
        icon: "cash",
        id: "cat-new",
        name: "Reinvestment",
        owner: "FAMILY",
        ownerId: "family-1",
        scope: "FAMILY",
        type: CategoryType.EXPENSE,
      }),
    ]);
    act(() => rerender({}));

    expect(mutation.value.mutate).toHaveBeenCalledWith({
      accountId: null,
      categoryId: "cat-new",
      enabled: false,
      ownerId: "family-1",
    });
  });

  it("SHOULD omit the name WHEN the picker creates a category without a search text", () => {
    const { result } = renderHook(() => useReinvestmentSettingsViewModel());

    act(() => result.current.onCreateCategory("family-1", ""));

    expect(mockOpenModal).toHaveBeenCalledWith("add_new_category", {
      ownerId: "family-1",
      type: "EXPENSE",
    });
  });

  it("SHOULD flag loading WHILE the owners are pending AND an error when a read fails", async () => {
    ownersQuery.reset().withStatus("pending");
    const loading = renderHook(() => useReinvestmentSettingsViewModel());

    expect(loading.result.current.isLoading).toBe(true);
    expect(loading.result.current.isError).toBe(false);
    expect(loading.result.current.owners).toEqual([]);

    ownersQuery.reset().withData([person, family, archivedFamily]);
    categoriesQuery.reset().withError();
    const failed = renderHook(() => useReinvestmentSettingsViewModel());

    expect(failed.result.current.isError).toBe(true);
    expect(failed.result.current.isLoading).toBe(false);

    await act(async () => {
      await failed.result.current.onRetry();
    });
    expect(ownersQuery.value.refetch).toHaveBeenCalled();
    expect(categoriesQuery.value.refetch).toHaveBeenCalled();
    expect(accountsQuery.value.refetch).toHaveBeenCalled();
    expect(settingsResults[0].refetch).toHaveBeenCalled();
  });
});

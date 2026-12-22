import { useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";

import { useMutation, useQuery } from "@infrastructure/fetcher";
import useOwnerScopedQuery from "@presentation/hooks/useOwnerScopedQuery";
import invalidateFinanceData from "@screens/Financial/hooks/invalidateFinanceData";
import useActiveOwners from "@screens/Financial/hooks/useActiveOwners";

import { detail } from "../../../mocks/goal.mocks";
import useGoalFormViewModel from "./useGoalFormViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@presentation/hooks/useOwnerScopedQuery");
jest.mock("@screens/Financial/hooks/useActiveOwners");
jest.mock("@screens/Investment/FixedIncome/hooks/useDebouncedValue", () => ({
  __esModule: true,
  default: (value: unknown) => value,
}));
jest.mock("@screens/Navigation/hooks/useModalNavigation", () => ({
  __esModule: true,
  default: () => ({ closeModal: mockCloseModal, openModal: jest.fn() }),
}));
jest.mock("@screens/Financial/hooks/invalidateFinanceData", () => ({
  __esModule: true,
  default: jest.fn(),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    createFinancialGoalUseCase: { execute: jest.fn(), uniqueName: "create" },
    getFinancialAccountsUseCase: { execute: jest.fn() },
    getFinancialGoalUseCase: { execute: jest.fn() },
    getInvestmentAssetsUseCase: { execute: jest.fn() },
    previewFinancialGoalUseCase: { execute: jest.fn() },
    updateFinancialGoalUseCase: { execute: jest.fn(), uniqueName: "update" },
  },
}));

const mockCloseModal = jest.fn();
const mutations: Record<string, { mutate: jest.Mock; status: string }> = {};
const accounts = [
  {
    balance: 90000,
    currency: "BRL",
    id: "checking",
    isFavorite: true,
    name: "Checking",
    ownerId: "owner-1",
    status: "ACTIVE",
    type: "CHECKING",
  },
  {
    balance: 500000,
    currency: "BRL",
    id: "savings",
    isFavorite: false,
    name: "Savings",
    ownerId: "owner-1",
    status: "ACTIVE",
    type: "SAVINGS",
  },
  {
    balance: 1,
    currency: "USD",
    id: "dollar",
    isFavorite: false,
    name: "Dollar",
    ownerId: "owner-1",
    status: "ACTIVE",
    type: "SAVINGS",
  },
];
const assets = [
  { id: "bond", name: "Bond", ownerId: "owner-1", status: "ACTIVE" },
  { id: "other", name: "Other", ownerId: "owner-2", status: "ACTIVE" },
];
const previewData = {
  counted: [],
  left: 1,
  monthsLeft: 1,
  neededThisMonth: 1,
  overlaps: [
    {
      goalId: "goal-9",
      name: "Printer",
      sourceId: "savings",
      sourceKind: "ACCOUNT",
    },
  ],
  plan: [],
  saved: 0,
};

function given({ editing = false }: { editing?: boolean } = {}) {
  jest.mocked(useActiveOwners).mockReturnValue({
    data: [
      { id: "owner-1", name: "Me", type: "USER" },
      { id: "family-1", name: "Family", type: "FAMILY" },
    ],
  } as never);
  jest.mocked(useOwnerScopedQuery).mockImplementation(((props: {
    cacheKey: string[];
  }) => ({
    data: props.cacheKey.includes("accounts")
      ? accounts
      : goalDetailData(editing),
    error: null,
  })) as never);
  jest.mocked(useQuery).mockImplementation(((props: {
    cacheKey: string[];
  }) => ({
    data: props.cacheKey.includes("preview") ? previewData : assets,
    isFetching: false,
  })) as never);
  jest.mocked(useMutation).mockImplementation(((props: {
    cacheKey: string[];
  }) => {
    const key = props.cacheKey[0];

    mutations[key] ??= { mutate: jest.fn(), status: "idle" };

    return { ...mutations[key], error: null, isFetching: false };
  }) as never);
}

function goalDetailData(editing: boolean) {
  return editing ? { goal: detail, months: [], plan: [] } : undefined;
}

function setup(params: Record<string, string> = {}) {
  jest.mocked(useLocalSearchParams).mockReturnValue(params as never);

  return renderHook(() => useGoalFormViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  Object.keys(mutations).forEach((key) => delete mutations[key]);
  given();
});

it("SHOULD start a new goal for the personal owner with the favorite account as origin", () => {
  const { result } = setup();

  expect(result.current.isEditing).toBe(false);
  expect(result.current.state).toMatchObject({
    itemDayText: "1",
    originAccountId: "checking",
    ownerId: "owner-1",
    sources: [],
  });
  expect(result.current.ownerChoices.length).toBe(2);
  expect(result.current.accountOptions.map((option) => option.value)).toEqual([
    "checking",
    "savings",
  ]);
  expect(result.current.autoFocusDeadline).toBe(false);
});

it("SHOULD list the accounts AND investments of the owner that are not sources yet", () => {
  const { result } = setup();

  expect(result.current.candidates).toEqual([
    { label: "Checking", value: "ACCOUNT:checking" },
    { label: "Savings", value: "ACCOUNT:savings" },
    { label: "Bond", value: "ASSET:bond" },
  ]);

  act(() => result.current.onAddSource("ACCOUNT:savings"));

  expect(
    result.current.candidates.map((candidate) => candidate.value),
  ).not.toContain("ACCOUNT:savings");
});

it("SHOULD add a source with its default mode, change the mode AND the cap, then remove it", () => {
  const { result } = setup();

  act(() => result.current.onAddSource("ACCOUNT:checking"));
  act(() => result.current.onAddSource("ASSET:bond"));

  expect(result.current.sources).toMatchObject([
    { hasMode: true, kind: "ACCOUNT", mode: "SINCE_START", name: "Checking" },
    { hasMode: false, kind: "ASSET", name: "Bond" },
  ]);

  const key = result.current.sources[0].key;

  act(() => result.current.onSourceMode(key, "WHOLE_BALANCE"));
  act(() => result.current.onSourceCap(key, 1000000));

  expect(result.current.sources[0]).toMatchObject({
    capCents: 1000000,
    mode: "WHOLE_BALANCE",
  });

  act(() => result.current.onOpenSheet(key));
  expect(result.current.sheetKey).toBe(key);
  act(() => result.current.onRemoveSource(key));
  expect(result.current.sources).toHaveLength(1);
  expect(result.current.sheetKey).toBeUndefined();
  act(() => result.current.onCloseSheet());
});

it("SHOULD attach the overlaps of the preview to the source", () => {
  const { result } = setup();

  act(() => result.current.onAddSource("ACCOUNT:savings"));

  expect(result.current.sources[0].overlaps).toHaveLength(1);
});

it("SHOULD show the errors AND not create WHEN the form is invalid", () => {
  const { result } = setup();

  act(() => result.current.onSave());

  expect(result.current.errors.name).toBe("financial.goals.form.errorName");
  expect(mutations.create.mutate).not.toHaveBeenCalled();
});

it("SHOULD create the goal with the owner AND the params of the form", () => {
  const { result } = setup();

  act(() => {
    result.current.patch({
      deadlineText: "2027-06",
      name: "Printer",
      targetCents: 300000,
    });
  });
  act(() => result.current.onAddSource("ACCOUNT:savings"));
  act(() => result.current.onSave());

  expect(mutations.create.mutate).toHaveBeenCalledWith(
    expect.objectContaining({
      deadlineMonth: "2027-06",
      name: "Printer",
      originAccountId: "checking",
      owner: "USER",
      ownerId: "owner-1",
      target: 300000,
    }),
  );
});

it("SHOULD update an existing goal AND tell it is dirty after a change", () => {
  given({ editing: true });
  const { result } = setup({ focus: "deadline", id: "goal-1" });

  expect(result.current.isEditing).toBe(true);
  expect(result.current.autoFocusDeadline).toBe(true);
  expect(result.current.isDirty).toBe(false);
  expect(result.current.ownerChoices).toEqual([]);

  act(() => result.current.patch({ deadlineText: "2028-01" }));
  expect(result.current.isDirty).toBe(true);
  act(() => result.current.onSave());

  expect(mutations.update.mutate).toHaveBeenCalledWith(
    expect.objectContaining({ deadlineMonth: "2028-01", id: "goal-1" }),
  );
});

it("SHOULD flag a goal that is not found WHEN editing fails to load", () => {
  jest.mocked(useOwnerScopedQuery).mockImplementation(((props: {
    cacheKey: string[];
  }) => ({
    data: props.cacheKey.includes("accounts") ? accounts : undefined,
    error: props.cacheKey.includes("detail") ? new Error("404") : null,
  })) as never);

  expect(setup({ id: "goal-1" }).result.current.isNotFound).toBe(true);
});

it("SHOULD refresh the finance data AND close WHEN the write succeeds", () => {
  mutations.create = { mutate: jest.fn(), status: "success" };

  setup();

  expect(invalidateFinanceData).toHaveBeenCalled();
  expect(mockCloseModal).toHaveBeenCalled();
});

it("SHOULD toggle the collapsed preview", () => {
  const { result } = setup();

  act(() => result.current.onTogglePreview());

  expect(result.current.isPreviewOpen).toBe(true);
});

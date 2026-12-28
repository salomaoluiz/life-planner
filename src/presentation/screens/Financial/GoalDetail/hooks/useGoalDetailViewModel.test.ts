import { useIsFocused } from "@react-navigation/native";
import { router, useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";

import { useMutation } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import useOwnerScopedQuery from "@presentation/hooks/useOwnerScopedQuery";
import invalidateFinanceData from "@screens/Financial/hooks/invalidateFinanceData";
import invalidateInbox from "@screens/Financial/hooks/invalidateInbox";
import { openInboxRecordModal } from "@screens/Financial/Transactions/pending/openTransactionModal";

import { detail } from "../../Goals/mocks/goal.mocks";
import useGoalDetailViewModel from "./useGoalDetailViewModel";

jest.mock("@react-navigation/native", () => ({ useIsFocused: jest.fn() }));
jest.mock("expo-router", () => ({
  router: { back: jest.fn() },
  useLocalSearchParams: jest.fn(),
}));
jest.mock("@infrastructure/fetcher");
let mockInbox: undefined | { items: { id: string }[] };

jest.mock("@screens/Financial/hooks/useOriginUpcomingLine", () => ({
  __esModule: true,
  default: () => ({
    inbox: mockInbox,
    line: null,
    onOpen: jest.fn(),
  }),
}));
jest.mock("@presentation/hooks/useOwners");
jest.mock("@presentation/hooks/useOwnerScopedQuery");
jest.mock("@screens/Navigation/hooks/useModalNavigation", () => ({
  __esModule: true,
  default: () => ({ openModal: mockOpenModal }),
}));
jest.mock("@screens/Financial/hooks/invalidateFinanceData", () => ({
  __esModule: true,
  default: jest.fn(),
}));
jest.mock("@screens/Financial/hooks/invalidateInbox", () => ({
  __esModule: true,
  default: jest.fn(),
}));
jest.mock(
  "@screens/Financial/Transactions/pending/openTransactionModal",
  () => ({
    openInboxRecordModal: jest.fn(),
  }),
);
jest.mock("@application/useCases", () => ({
  useCases: {
    deleteFinancialGoalUseCase: { execute: jest.fn(), uniqueName: "delete" },
    discardFinancialInboxItemUseCase: {
      execute: jest.fn(),
      uniqueName: "skip",
    },
    getFinancialAccountsUseCase: { execute: jest.fn() },
    getFinancialGoalUseCase: { execute: jest.fn() },
    getFinancialInboxItemsUseCase: { execute: jest.fn() },
    restoreFinancialInboxItemUseCase: {
      execute: jest.fn(),
      uniqueName: "undo",
    },
    updateFinancialGoalUseCase: { execute: jest.fn(), uniqueName: "update" },
  },
}));

const mockOpenModal = jest.fn();
const refetch = jest.fn();
const mutations: Record<string, { mutate: jest.Mock; status: string }> = {};
const response = { goal: detail, months: [], plan: [] };

function given(owner: unknown = { id: "owner-1", name: "Me", type: "USER" }) {
  jest.mocked(useIsFocused).mockReturnValue(true);
  jest.mocked(useLocalSearchParams).mockReturnValue({ id: "goal-1" } as never);
  jest.mocked(useOwners).mockReturnValue({ data: [owner] } as never);
  jest.mocked(useOwnerScopedQuery).mockImplementation(((props: {
    cacheKey: string[];
  }) => {
    const key = props.cacheKey.join(".");

    if (key.includes("accounts")) {
      return { data: [{ id: "account-1", name: "Checking" }] };
    }

    return { data: response, error: null, isFetching: false, refetch };
  }) as never);
  jest.mocked(useMutation).mockImplementation(((props: {
    cacheKey: string[];
  }) => {
    const key = props.cacheKey[0];

    mutations[key] ??= { mutate: jest.fn(), status: "idle" };

    return { ...mutations[key], error: null };
  }) as never);
}

beforeEach(() => {
  jest.clearAllMocks();
  mockInbox = { items: [{ id: "item-1" }] };
  Object.keys(mutations).forEach((key) => delete mutations[key]);
  given();
});

it("SHOULD expose the goal, the account names AND the owner", () => {
  const { result } = renderHook(() => useGoalDetailViewModel());

  expect(result.current.goal?.id).toBe("goal-1");
  expect(result.current.accountNames.get("account-1")).toBe("Checking");
  expect(result.current.isPersonal).toBe(true);
  expect(result.current.canLaunch).toBe(true);
  expect(result.current.tab).toBe("history");
  expect(refetch).toHaveBeenCalled();
});

it("SHOULD name a family owner", () => {
  given({ id: "owner-1", name: "Family", type: "FAMILY" });

  const { result } = renderHook(() => useGoalDetailViewModel());

  expect(result.current.isPersonal).toBe(false);
  expect(result.current.ownerName).toBe("Family");
});

it("SHOULD open the record modal of the open item over the goal", () => {
  const { result } = renderHook(() => useGoalDetailViewModel());

  result.current.onLaunch();

  expect(openInboxRecordModal).toHaveBeenCalledWith(
    { id: "item-1" },
    "/financial/goals/detail/goal-1",
  );
});

it("SHOULD skip the month AND undo it through the inbox discard and restore", () => {
  const { result } = renderHook(() => useGoalDetailViewModel());

  result.current.onSkip();
  result.current.onUndo();

  expect(mutations.skip.mutate).toHaveBeenCalledWith({ id: "item-1" });
  expect(mutations.undo.mutate).toHaveBeenCalledWith({ id: "item-1" });
});

it("SHOULD open the form to edit AND on the sources", () => {
  const { result } = renderHook(() => useGoalDetailViewModel());

  result.current.onEdit();
  result.current.onFocusSources();

  expect(mockOpenModal).toHaveBeenCalledWith("goal_form", { id: "goal-1" });
  expect(mockOpenModal).toHaveBeenCalledWith("goal_form", {
    focus: "sources",
    id: "goal-1",
  });
});

it("SHOULD archive, reactivate AND ask before deleting", () => {
  const { result } = renderHook(() => useGoalDetailViewModel());

  result.current.onArchive();
  result.current.onReactivate();
  act(() => result.current.onDelete());

  expect(mutations.update.mutate).toHaveBeenCalledWith({
    archived: true,
    id: "goal-1",
  });
  expect(mutations.update.mutate).toHaveBeenCalledWith({
    archived: false,
    id: "goal-1",
  });
  expect(result.current.isDeleteOpen).toBe(true);

  act(() => result.current.onConfirmDelete());

  expect(mutations.delete.mutate).toHaveBeenCalledWith({ id: "goal-1" });
  expect(result.current.isDeleteOpen).toBe(false);

  act(() => result.current.onDelete());
  act(() => result.current.onCloseDelete());
  expect(result.current.isDeleteOpen).toBe(false);
});

it("SHOULD switch the panel tab", () => {
  const { result } = renderHook(() => useGoalDetailViewModel());

  act(() => result.current.onTab("plan"));

  expect(result.current.tab).toBe("plan");
});

it("SHOULD go back after a delete, refresh after an update AND refresh the inbox after a skip", () => {
  mutations.delete = { mutate: jest.fn(), status: "success" };
  mutations.update = { mutate: jest.fn(), status: "success" };
  mutations.skip = { mutate: jest.fn(), status: "success" };

  renderHook(() => useGoalDetailViewModel());

  expect(router.back).toHaveBeenCalled();
  expect(invalidateFinanceData).toHaveBeenCalled();
  expect(invalidateInbox).toHaveBeenCalled();
});

it("SHOULD refetch on refresh AND retry", async () => {
  const { result } = renderHook(() => useGoalDetailViewModel());

  await result.current.onRefresh();
  await result.current.onRetry();

  expect(refetch).toHaveBeenCalledTimes(3);
});

it("SHOULD not launch WHILE the inbox item is unknown", () => {
  mockInbox = undefined;
  jest.mocked(useOwnerScopedQuery).mockImplementation(((props: {
    cacheKey: string[];
  }) => ({
    data: props.cacheKey.includes("detail") ? response : undefined,
    error: null,
    isFetching: false,
    refetch,
  })) as never);

  const { result } = renderHook(() => useGoalDetailViewModel());

  result.current.onLaunch();

  expect(result.current.canLaunch).toBe(false);
  expect(openInboxRecordModal).not.toHaveBeenCalled();
});

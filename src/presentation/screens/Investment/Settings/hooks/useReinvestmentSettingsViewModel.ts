import { useIsFocused } from "@react-navigation/native";
import { useEffect, useRef, useState } from "react";

import AccountDTO from "@application/dto/financial/AccountDTO";
import CategoryDTO from "@application/dto/financial/CategoryDTO";
import { financeKeys } from "@application/queryKeys/financeKeys";
import { investmentKeys } from "@application/queryKeys/investmentKeys";
import { useCases } from "@application/useCases";
import { CategoryType } from "@domain/entities/financial/CategoryEntity";
import InvestmentReinvestmentSettingsEntity from "@domain/entities/investment/InvestmentReinvestmentSettingsEntity";
import { SetInvestmentReinvestmentSettingsParams } from "@domain/repositories/investment";
import {
  invalidateFetcherData,
  refetchStaleFetcherData,
  useMutation,
  useQueries,
  useQuery,
} from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import { useLocaleTag } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

import {
  activeExpenseCategories,
  buildReinvestmentOwnerItem,
  defaultCategoryName,
  dropDraft,
  NO_ACCOUNT,
  ReinvestmentDraft,
  reinvestmentErrorMessageKey,
  ReinvestmentOwnerItem,
  sortedReinvestmentOwners,
} from "../models/reinvestmentModel";

export type ReinvestmentSettingsVM = ReturnType<
  typeof useReinvestmentSettingsViewModel
>;

export interface ReinvestmentToast {
  messageKey: TranslationKeys;
}

export default useReinvestmentSettingsViewModel;

// Spec 165 FR 10-15: one block per readable owner (Personal and families). Each switch/picker saves with PUT
// (which recalculates this month's item) and the preview comes back from the API. Archived families are read-only.
function useReinvestmentSettingsViewModel() {
  const isFocused = useIsFocused();
  const localeTag = useLocaleTag();
  const { openModal } = useModalNavigation();
  const ownersQuery = useOwners();
  const owners = sortedReinvestmentOwners(ownersQuery.data ?? []);
  const ownerIds = owners.map((owner) => owner.id);
  const ownersReady = !!ownersQuery.data;

  const categories = useQuery<CategoryDTO[]>({
    cacheKey: financeKeys.categories.raw(),
    enabled: ownersReady,
    fetch: async () => useCases.getFinancialCategoriesUseCase.execute(ownerIds),
  });
  const accounts = useQuery<AccountDTO[]>({
    cacheKey: financeKeys.accounts.raw(),
    enabled: ownersReady,
    fetch: async () => useCases.getFinancialAccountsUseCase.execute(ownerIds),
  });
  const settings = useQueries<InvestmentReinvestmentSettingsEntity>({
    queries: owners.map((owner) => ({
      cacheKey: investmentKeys.reinvestmentSettings(owner.id),
      enabled: ownersReady,
      fetch: async () =>
        useCases.getInvestmentReinvestmentSettingsUseCase.execute({
          ownerId: owner.id,
        }),
    })),
  });

  const [drafts, setDrafts] = useState<Record<string, ReinvestmentDraft>>({});
  const [pendingOwnerId, setPendingOwnerId] = useState<string>();
  const [pendingCreateOwnerId, setPendingCreateOwnerId] = useState<string>();
  const [toast, setToast] = useState<ReinvestmentToast>();
  const knownCategoryIds = useRef<Record<string, string[]>>({});

  const save = useMutation<
    SetInvestmentReinvestmentSettingsParams,
    InvestmentReinvestmentSettingsEntity
  >({
    cacheKey: [useCases.setInvestmentReinvestmentSettingsUseCase.uniqueName],
    fetch: useCases.setInvestmentReinvestmentSettingsUseCase.execute,
  });
  const {
    error: saveError,
    isFetching: saving,
    reset: resetSave,
    status: saveStatus,
  } = save;

  // Returning from the create-category modal refreshes the categories (the new one must appear and be picked).
  useEffect(() => {
    if (isFocused) {
      refetchStaleFetcherData([
        financeKeys.categories.all(),
        financeKeys.accounts.all(),
      ]);
    }
  }, [isFocused]);

  useEffect(() => {
    if (saveStatus !== "success" || !pendingOwnerId) {
      return;
    }
    const ownerId = pendingOwnerId;
    setPendingOwnerId(undefined);
    resetSave();
    void (async () => {
      await Promise.all([
        invalidateFetcherData(investmentKeys.reinvestmentSettings(ownerId)),
        invalidateFetcherData(financeKeys.inbox.all()),
      ]);
      setDrafts((current) => dropDraft(current, ownerId));
    })();
  }, [saveStatus, pendingOwnerId, resetSave]);

  useEffect(() => {
    if (!saveError || !pendingOwnerId) {
      return;
    }
    const ownerId = pendingOwnerId;
    setDrafts((current) => dropDraft(current, ownerId));
    setToast({ messageKey: reinvestmentErrorMessageKey(saveError) });
    setPendingOwnerId(undefined);
    resetSave();
  }, [saveError, pendingOwnerId, resetSave]);

  function baseOf(ownerId: string) {
    const index = owners.findIndex((owner) => owner.id === ownerId);

    return index >= 0 ? settings[index]?.data : undefined;
  }

  function persist(ownerId: string, patch: ReinvestmentDraft) {
    const owner = owners.find((item) => item.id === ownerId);
    const base = baseOf(ownerId);

    if (!owner || owner.archived || !base || saving) {
      return;
    }
    const current = { ...base, ...drafts[ownerId], ...patch };
    const payload: SetInvestmentReinvestmentSettingsParams = {
      accountId: current.accountId ?? null,
      categoryId: current.categoryId ?? null,
      enabled: current.enabled,
      ownerId,
    };
    setDrafts((state) => ({
      ...state,
      [ownerId]: {
        accountId: payload.accountId ?? null,
        categoryId: payload.categoryId ?? null,
        enabled: payload.enabled,
      },
    }));
    setPendingOwnerId(ownerId);
    save.mutate(payload);
  }

  // Picks the category created from the inline modal when the list gains one for that owner (spec 126 pattern).
  useEffect(() => {
    if (!pendingCreateOwnerId || !categories.data) {
      return;
    }
    const ownerId = pendingCreateOwnerId;
    const known = knownCategoryIds.current[ownerId] ?? [];
    const created = activeExpenseCategories(categories.data, ownerId).find(
      (category) => !known.includes(category.id),
    );

    if (!created) {
      return;
    }
    setPendingCreateOwnerId(undefined);
    persist(ownerId, { categoryId: created.id });
  }, [categories.data, pendingCreateOwnerId]);

  function onToggle(ownerId: string, enabled: boolean) {
    const base = baseOf(ownerId);

    if (!base) {
      return;
    }
    const effective = { ...base, ...drafts[ownerId] };

    if (effective.enabled === enabled) {
      return;
    }
    persist(ownerId, { enabled });
  }

  function onCategoryChange(ownerId: string, categoryId?: string) {
    const base = baseOf(ownerId);

    if (!base) {
      return;
    }
    const effective = { ...base, ...drafts[ownerId] };
    const next = categoryId ?? null;

    if ((effective.categoryId ?? null) === next) {
      return;
    }
    persist(ownerId, { categoryId: next });
  }

  function onAccountChange(ownerId: string, value: string) {
    const base = baseOf(ownerId);

    if (!base) {
      return;
    }
    const effective = { ...base, ...drafts[ownerId] };
    const next = value === NO_ACCOUNT ? null : value;

    if ((effective.accountId ?? null) === next) {
      return;
    }
    persist(ownerId, { accountId: next });
  }

  function onCreateCategory(ownerId: string, name: string) {
    const owner = owners.find((item) => item.id === ownerId);

    if (!owner || owner.archived || saving) {
      return;
    }
    knownCategoryIds.current[ownerId] = (categories.data ?? [])
      .filter(
        (category) =>
          category.type === CategoryType.EXPENSE &&
          category.scopeOwnerIds.includes(ownerId),
      )
      .map((category) => category.id);
    setPendingCreateOwnerId(ownerId);
    openModal("add_new_category", {
      ...(name.trim() ? { name } : {}),
      ownerId,
      type: CategoryType.EXPENSE,
    });
  }

  async function onRetry() {
    await Promise.all([
      ownersQuery.refetch(),
      categories.refetch(),
      accounts.refetch(),
      ...settings.map(async (result) => {
        await result.refetch();
      }),
    ]);
  }

  const defaultName = defaultCategoryName(localeTag);
  const items = owners.map((owner, index) =>
    buildReinvestmentOwnerItem({
      accounts: accounts.data ?? [],
      base: settings[index]?.data,
      categories: categories.data ?? [],
      defaultName,
      draft: drafts[owner.id],
      localeTag,
      owner,
      saving,
    }),
  );
  const isError =
    (!!ownersQuery.error && !ownersQuery.data) ||
    (!!categories.error && !categories.data) ||
    (!!accounts.error && !accounts.data) ||
    settings.some((result) => !!result.error && !result.data);
  const isLoading =
    !isError &&
    (!ownersQuery.data ||
      !categories.data ||
      !accounts.data ||
      settings.some((result) => !result.data));

  return {
    isError,
    isLoading,
    onAccountChange,
    onCategoryChange,
    onCreateCategory,
    onRetry,
    onToastHide: () => setToast(undefined),
    onToggle,
    owners: items as ReinvestmentOwnerItem[],
    toast,
  };
}

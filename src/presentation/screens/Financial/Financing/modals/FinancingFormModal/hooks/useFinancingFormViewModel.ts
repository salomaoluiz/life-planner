import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { financeKeys } from "@application/queryKeys/financeKeys";
import { useCases } from "@application/useCases";
import { todayCalendarDate } from "@data/models/financial/calendarDate";
import { FinancingPreviewEntity } from "@domain/entities/financial/FinancingEntity";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import useOwnerScopedQuery from "@presentation/hooks/useOwnerScopedQuery";
import { useLocaleTag } from "@presentation/i18n";
import invalidateFinanceData from "@screens/Financial/hooks/invalidateFinanceData";
import useActiveOwners from "@screens/Financial/hooks/useActiveOwners";
import {
  buildOwnerChoices,
  personalOwnerId,
} from "@screens/Financial/models/ownerOptions";
import { getFinancialErrorMessageKey } from "@screens/Financial/utils/financialErrorMessage";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

import {
  createInitialState,
  FinancingFormState,
  isSameState,
  MAX_FEES,
  newFeeKey,
  rewritesSchedule,
  stateFromDetail,
  toFormParams,
  validate,
} from "../models/financingForm";

type FinancingFormVM = ReturnType<typeof useFinancingFormViewModel>;

export type { FinancingFormVM };
export default useFinancingFormViewModel;

function financingCategoryName(languageTag: string): string {
  return languageTag.startsWith("pt") ? "Financiamento" : "Financing";
}

// Spec 167 FR 1-4, 24: the create / edit form with the live SAC preview.
function useFinancingFormViewModel() {
  const { closeModal } = useModalNavigation();
  const languageTag = useLocaleTag();
  const params = useLocalSearchParams<{ id?: string; ownerId?: string }>();
  const isEditing = !!params.id;
  const today = todayCalendarDate();

  const owners = useActiveOwners();
  const accounts = useOwnerScopedQuery({
    cacheKey: financeKeys.accounts.raw(),
    fetch: async (list) =>
      useCases.getFinancialAccountsUseCase.execute(
        list.map((owner) => owner.id),
      ),
  });
  const categories = useOwnerScopedQuery({
    cacheKey: financeKeys.categories.raw(),
    fetch: async (list) =>
      useCases.getFinancialCategoriesUseCase.execute(
        list.map((owner) => owner.id),
      ),
  });
  const detail = useOwnerScopedQuery({
    cacheKey: financeKeys.financings.raw("detail", params.id ?? "", today),
    enabled: isEditing,
    fetch: async () =>
      useCases.getFinancialFinancingUseCase.execute({
        id: params.id as string,
        locale: languageTag,
        today,
      }),
  });

  const initial = useMemo<FinancingFormState | undefined>(() => {
    if (!owners.data) {
      return undefined;
    }
    if (isEditing) {
      return detail.data ? stateFromDetail(detail.data.financing) : undefined;
    }

    return createInitialState({
      ownerId:
        params.ownerId ?? personalOwnerId(owners.data) ?? owners.data[0].id,
      startMonth: today.slice(0, 7),
    });
  }, [owners.data, isEditing, detail.data, params.ownerId, today]);

  const [edited, setEdited] = useState<FinancingFormState>();
  const [submitted, setSubmitted] = useState(false);
  const state = edited ?? initial;
  const isDirty = !!edited && !!initial && !isSameState(edited, initial);

  function patch(change: Partial<FinancingFormState>) {
    if (state) {
      setEdited({ ...state, ...change });
    }
  }

  const createMutation = useMutation({
    cacheKey: [useCases.createFinancialFinancingUseCase.uniqueName],
    fetch: useCases.createFinancialFinancingUseCase.execute,
  });
  const updateMutation = useMutation({
    cacheKey: [useCases.updateFinancialFinancingUseCase.uniqueName],
    fetch: useCases.updateFinancialFinancingUseCase.execute,
  });
  const categoryMutation = useMutation({
    cacheKey: [useCases.createFinancialCategoryUseCase.uniqueName],
    fetch: useCases.createFinancialCategoryUseCase.execute,
  });

  useEffect(() => {
    if (
      createMutation.status === "success" ||
      updateMutation.status === "success"
    ) {
      void invalidateFinanceData();
      closeModal();
    }
  }, [createMutation.status, updateMutation.status]);
  useEffect(() => {
    if (categoryMutation.status === "success") {
      void categories.refetch();
    }
  }, [categoryMutation.status]);

  const errors = submitted && state ? validate(state) : {};
  const liveErrors = state ? validate(state) : {};
  const hasLiveErrors = Object.keys(liveErrors).length > 0;
  const ownerId = state?.ownerId ?? "";
  const ownerAccounts = (accounts.data ?? []).filter(
    (account) =>
      account.ownerId === ownerId &&
      account.status === "ACTIVE" &&
      (account.currency === undefined || account.currency === "BRL"),
  );
  const ownerCategories = (categories.data ?? []).filter(
    (category) =>
      category.type === "EXPENSE" &&
      category.status !== "ARCHIVED" &&
      (category.ownerId === ownerId ||
        (category.scopeOwnerIds ?? []).includes(ownerId)),
  );
  const hasFinancingCategory = ownerCategories.some(
    (category) =>
      category.name.trim().toLowerCase() ===
      financingCategoryName(languageTag).toLowerCase(),
  );

  const formParams = state && !hasLiveErrors ? toFormParams(state) : undefined;
  const ownerType =
    owners.data?.find((owner) => owner.id === ownerId)?.type ===
    OwnerType.FAMILY
      ? "FAMILY"
      : "USER";
  const preview = useQuery<FinancingPreviewEntity>({
    cacheKey: financeKeys.financings.raw(
      "preview",
      JSON.stringify(formParams ?? {}),
    ),
    enabled: !!formParams && !!state?.ownerId,
    fetch: async () =>
      useCases.previewFinancialFinancingUseCase.execute({
        ...(formParams as ReturnType<typeof toFormParams>),
        locale: languageTag,
        owner: ownerType,
        ownerId,
        today,
      }),
  });

  function onSave() {
    setSubmitted(true);
    if (!state || !initial || hasLiveErrors) {
      return;
    }

    const base = { ...toFormParams(state), locale: languageTag, today };

    if (isEditing) {
      updateMutation.mutate({ ...base, id: params.id as string });

      return;
    }
    createMutation.mutate({ ...base, owner: ownerType, ownerId });
  }

  function onCreateCategory() {
    categoryMutation.mutate({
      icon: "home-city-outline",
      name: financingCategoryName(languageTag),
      owner: ownerType,
      ownerId,
      type: "EXPENSE",
    });
  }

  const ownerChoices = useMemo(
    () => (isEditing ? [] : buildOwnerChoices(owners.data ?? [])),
    [owners.data, isEditing],
  );

  return {
    accountOptions: ownerAccounts.map((account) => ({
      label: account.name,
      value: account.id,
    })),
    categoryOptions: ownerCategories.map((category) => ({
      label: category.name,
      value: category.id,
    })),
    errors,
    formErrorKey: getFinancialErrorMessageKey(
      createMutation.error ?? updateMutation.error ?? categoryMutation.error,
    ),
    hasFinancingCategory,
    isDirty,
    isEditing,
    isLoading: !state,
    isNotFound: isEditing && !!detail.error && !detail.data,
    isSaving: createMutation.isFetching || updateMutation.isFetching,
    languageTag,
    maxFees: MAX_FEES,
    onAddFee: () =>
      state &&
      patch({
        fees: [...state.fees, { amountCents: 0, key: newFeeKey(), name: "" }],
      }),
    onClose: closeModal,
    onCreateCategory,
    onFeeAmount: (key: string, amountCents: number) =>
      state &&
      patch({
        fees: state.fees.map((fee) =>
          fee.key === key ? { ...fee, amountCents } : fee,
        ),
      }),
    onFeeName: (key: string, name: string) =>
      state &&
      patch({
        fees: state.fees.map((fee) =>
          fee.key === key ? { ...fee, name } : fee,
        ),
      }),
    onRemoveFee: (key: string) =>
      state && patch({ fees: state.fees.filter((fee) => fee.key !== key) }),
    onSave,
    ownerChoices,
    patch,
    preview: preview.data,
    previewLoading: preview.isFetching && !preview.data,
    rewrites:
      isEditing && !!state && !!initial && rewritesSchedule(state, initial),
    state,
    today,
  };
}

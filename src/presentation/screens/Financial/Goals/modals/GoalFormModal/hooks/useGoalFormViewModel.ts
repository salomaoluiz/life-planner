import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { financeKeys } from "@application/queryKeys/financeKeys";
import { investmentKeys } from "@application/queryKeys/investmentKeys";
import { useCases } from "@application/useCases";
import { todayCalendarDate } from "@data/models/financial/calendarDate";
import {
  GoalDetailResponseEntity,
  GoalPreviewEntity,
  GoalSourceKind,
  OverlapEntity,
} from "@domain/entities/financial/GoalEntity";
import { InvestmentAssetStatus } from "@domain/entities/investment/enums";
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
import useDebouncedValue from "@screens/Investment/FixedIncome/hooks/useDebouncedValue";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

import {
  addSource,
  createInitialState,
  GoalFormState,
  isSameState,
  MAX_SOURCES,
  sourceFromAccount,
  sourceFromAsset,
  SourceState,
  stateFromDetail,
  toFormParams,
  validate,
} from "../models/goalForm";

type GoalFormVM = ReturnType<typeof useGoalFormViewModel>;

interface SourceView {
  balance?: number;
  capCents: number;
  hasMode: boolean;
  key: string;
  kind: GoalSourceKind;
  mode: "SINCE_START" | "WHOLE_BALANCE";
  name: string;
  overlaps: OverlapEntity[];
}

export type { GoalFormVM, SourceView };
export default useGoalFormViewModel;

// Spec 168 FR 1-6, 27: the create / edit form with the live plan preview, the sources (accounts and investments with
// mode and cap), the origin account and the item day.
function useGoalFormViewModel() {
  const { closeModal } = useModalNavigation();
  const languageTag = useLocaleTag();
  const params = useLocalSearchParams<{
    focus?: string;
    id?: string;
    ownerId?: string;
  }>();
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
  const assets = useQuery({
    cacheKey: investmentKeys.assets(InvestmentAssetStatus.ACTIVE),
    fetch: async () =>
      useCases.getInvestmentAssetsUseCase.execute({
        status: InvestmentAssetStatus.ACTIVE,
      }),
  });
  const detail = useOwnerScopedQuery<GoalDetailResponseEntity>({
    cacheKey: financeKeys.goals.raw("detail", params.id ?? "", today),
    enabled: isEditing,
    fetch: async () =>
      useCases.getFinancialGoalUseCase.execute({ id: params.id as string }),
  });

  const initial = useMemo<GoalFormState | undefined>(() => {
    if (!owners.data) {
      return undefined;
    }
    if (isEditing) {
      return detail.data ? stateFromDetail(detail.data.goal) : undefined;
    }
    const ownerId =
      params.ownerId ?? personalOwnerId(owners.data) ?? owners.data[0].id;
    const favorite = (accounts.data ?? []).find(
      (account) =>
        account.isFavorite &&
        account.ownerId === ownerId &&
        account.status === "ACTIVE",
    );

    return createInitialState({ originAccountId: favorite?.id, ownerId });
  }, [owners.data, isEditing, detail.data, params.ownerId, accounts.data]);

  const [edited, setEdited] = useState<GoalFormState>();
  const [submitted, setSubmitted] = useState(false);
  const [sheetKey, setSheetKey] = useState<string>();
  const [isPreviewOpen, setPreviewOpen] = useState(false);
  const state = edited ?? initial;
  const isDirty = !!edited && !!initial && !isSameState(edited, initial);

  function patch(change: Partial<GoalFormState>) {
    if (state) {
      setEdited({ ...state, ...change });
    }
  }

  const createMutation = useMutation({
    cacheKey: [useCases.createFinancialGoalUseCase.uniqueName],
    fetch: useCases.createFinancialGoalUseCase.execute,
  });
  const updateMutation = useMutation({
    cacheKey: [useCases.updateFinancialGoalUseCase.uniqueName],
    fetch: useCases.updateFinancialGoalUseCase.execute,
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

  const errors = submitted && state ? validate(state, today) : {};
  const liveErrors = state ? validate(state, today) : {};
  const hasLiveErrors = Object.keys(liveErrors).length > 0;
  const ownerId = state?.ownerId ?? "";
  const ownerAccounts = (accounts.data ?? []).filter(
    (account) =>
      account.ownerId === ownerId &&
      account.status === "ACTIVE" &&
      (account.currency === undefined || account.currency === "BRL"),
  );
  const ownerAssets = (assets.data ?? []).filter(
    (asset) => asset.ownerId === ownerId && asset.status === "ACTIVE",
  );
  const ownerType =
    owners.data?.find((owner) => owner.id === ownerId)?.type ===
    OwnerType.FAMILY
      ? "FAMILY"
      : "USER";

  // The preview waits 400 ms after the last change and never sends an invalid form.
  const formParams = state && !hasLiveErrors ? toFormParams(state) : undefined;
  const previewBody = formParams
    ? JSON.stringify({
        ...formParams,
        ...(isEditing ? { goalId: params.id } : {}),
        owner: ownerType,
        ownerId,
      })
    : "";
  const debouncedBody = useDebouncedValue(previewBody);
  const preview = useQuery<GoalPreviewEntity>({
    cacheKey: financeKeys.goals.raw("preview", debouncedBody),
    enabled: debouncedBody !== "",
    fetch: async () =>
      useCases.previewFinancialGoalUseCase.execute(JSON.parse(debouncedBody)),
  });

  const sources: SourceView[] = (state?.sources ?? []).map((source) => {
    const account =
      source.kind === "ACCOUNT"
        ? ownerAccounts.find((item) => item.id === source.accountId)
        : undefined;
    const asset =
      source.kind === "ASSET"
        ? ownerAssets.find((item) => item.id === source.assetId)
        : undefined;
    const id = source.accountId ?? source.assetId;

    return {
      balance: account?.balance,
      capCents: source.capCents,
      hasMode: source.kind === "ACCOUNT",
      key: source.key,
      kind: source.kind,
      mode: source.mode,
      name: account?.name ?? asset?.name ?? "",
      overlaps: (
        preview.data?.overlaps ??
        detail.data?.goal.overlaps ??
        []
      ).filter((overlap) => overlap.sourceId === id),
    };
  });

  // What "+ Adicionar conta ou investimento" lists: the active BRL accounts and assets not added yet.
  const used = new Set(
    (state?.sources ?? []).map((source) => source.accountId ?? source.assetId),
  );
  const candidates = [
    ...ownerAccounts
      .filter((account) => !used.has(account.id))
      .map((account) => ({
        label: account.name,
        value: `ACCOUNT:${account.id}`,
      })),
    ...ownerAssets
      .filter((asset) => !used.has(asset.id))
      .map((asset) => ({ label: asset.name, value: `ASSET:${asset.id}` })),
  ];

  function onAddSource(value: string) {
    if (!state) {
      return;
    }
    const [kind, id] = value.split(":");
    const account = ownerAccounts.find((item) => item.id === id);

    setEdited(
      addSource(
        state,
        kind === "ACCOUNT"
          ? sourceFromAccount({ id, type: account?.type })
          : sourceFromAsset(id),
      ),
    );
  }

  function patchSource(key: string, change: Partial<SourceState>) {
    if (state) {
      patch({
        sources: state.sources.map((source) =>
          source.key === key ? { ...source, ...change } : source,
        ),
      });
    }
  }

  function onSave() {
    setSubmitted(true);
    if (!state || !initial || hasLiveErrors) {
      return;
    }

    const base = toFormParams(state);

    if (isEditing) {
      updateMutation.mutate({ ...base, id: params.id as string });

      return;
    }
    createMutation.mutate({ ...base, owner: ownerType, ownerId });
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
    autoFocusDeadline: params.focus === "deadline",
    candidates,
    errors,
    formErrorKey: getFinancialErrorMessageKey(
      createMutation.error ?? updateMutation.error,
    ),
    isDirty,
    isEditing,
    isLoading: !state,
    isNotFound: isEditing && !!detail.error && !detail.data,
    isPreviewOpen,
    isSaving: createMutation.isFetching || updateMutation.isFetching,
    languageTag,
    maxSources: MAX_SOURCES,
    onAddSource,
    onClose: closeModal,
    onCloseSheet: () => setSheetKey(undefined),
    onOpenSheet: (key: string) => setSheetKey(key),
    onRemoveSource: (key: string) => {
      if (state) {
        patch({
          sources: state.sources.filter((source) => source.key !== key),
        });
        setSheetKey(undefined);
      }
    },
    onSave,
    onSourceCap: (key: string, capCents: number) =>
      patchSource(key, { capCents }),
    onSourceMode: (key: string, mode: "SINCE_START" | "WHOLE_BALANCE") =>
      patchSource(key, { mode }),
    onTogglePreview: () => setPreviewOpen((current) => !current),
    ownerChoices,
    patch,
    preview: preview.data,
    previewLoading: preview.isFetching && !preview.data,
    sheetKey,
    sources,
    state,
    today,
  };
}

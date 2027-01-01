import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import AccountDTO from "@application/dto/financial/AccountDTO";
import OwnerDTO from "@application/dto/user/OwnerDTO";
import { financeKeys } from "@application/queryKeys/financeKeys";
import { investmentKeys } from "@application/queryKeys/investmentKeys";
import { useCases } from "@application/useCases";
import { todayCalendarDate } from "@data/models/financial/calendarDate";
import { AccountType } from "@domain/entities/financial/AccountEntity";
import {
  InvestmentAssetClass,
  InvestmentFeeKind,
  InvestmentIncomeStatus,
  InvestmentOperationType,
  isInvestmentEvent,
} from "@domain/entities/investment/enums";
import { previewOperation } from "@domain/entities/investment/position";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import useOwnerScopedQuery from "@presentation/hooks/useOwnerScopedQuery";
import { useLocaleTag } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import {
  buildGoalTarget,
  parseGoalContext,
} from "@screens/Financial/Goals/models/goalRecord";
import invalidateInbox from "@screens/Financial/hooks/invalidateInbox";
import { fixedIncomeDateRange } from "@screens/Investment/FixedIncome/models/fixedIncome";
import invalidateInvestments from "@screens/Investment/hooks/invalidateInvestments";
import { formatDay } from "@screens/Investment/models/format";
import getInvestmentErrorMessage from "@screens/Investment/utils/investmentErrorMessage";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import { parseDecimal, ZERO } from "@utils/decimal";

import { EVENT_SEGMENT } from "../models/eventFormState";
import {
  addFee,
  createInitialState,
  FeeRow,
  hasErrors,
  isSameState,
  OperationFormState,
  removeFee,
  stateFromOperation,
  toCreateParams,
  toUpdateParams,
  updateFee,
  validate,
} from "../models/operationFormState";

export type OperationModalVM = ReturnType<typeof useOperationModalViewModel>;

interface AccountsData {
  accounts: AccountDTO[];
  owners: OwnerDTO[];
}

export default useOperationModalViewModel;

function brokerageRank(account: AccountDTO): number {
  return account.type === AccountType.BROKERAGE ? 0 : 1;
}

function byBrokerageThenName(a: AccountDTO, b: AccountDTO): number {
  return brokerageRank(a) - brokerageRank(b) || a.name.localeCompare(b.name);
}

function readOnlyKeyOf(
  accountUnreachable: boolean,
  archived: boolean,
): TranslationKeys | undefined {
  if (accountUnreachable) {
    return "investment.form.operation.readOnlyAccount";
  }

  return archived ? "investment.errors.archived" : undefined;
}

function useOperationModalViewModel() {
  const { closeModal, replaceModal } = useModalNavigation();
  const localeTag = useLocaleTag();
  const params = useLocalSearchParams<{
    assetId: string;
    // Spec 168: a CONTRIBUTION goal item: the prefill, the panel of the goal and the item the record closes.
    goalAmount?: string;
    goalContext?: string;
    goalDate?: string;
    goalDescription?: string;
    goalFromAccountId?: string;
    id?: string;
    inboxItemId?: string;
    ownerId?: string;
    quantity?: string;
    suggestionId?: string;
    unitPrice?: string;
  }>();
  const isEditing = !!params.id;
  const goal = useMemo(
    () => (isEditing ? undefined : parseGoalContext(params.goalContext)),
    [isEditing, params.goalContext],
  );
  const inboxItemId = goal ? params.inboxItemId : undefined;

  const detail = useQuery({
    cacheKey: [...investmentKeys.asset(params.assetId), "form"],
    fetch: async () =>
      useCases.getInvestmentAssetUseCase.execute(params.assetId),
  });
  const accountsQuery = useOwnerScopedQuery<AccountsData>({
    cacheKey: financeKeys.accounts.raw("investment-operation"),
    fetch: async (owners) => ({
      accounts: await useCases.getFinancialAccountsUseCase.execute(
        owners.map((owner) => owner.id),
      ),
      owners,
    }),
  });

  const asset = detail.data;
  const operation = asset?.operations.find((item) => item.id === params.id);
  const isNotFound =
    (!!detail.error && !asset) || (isEditing && !!asset && !operation);

  // Accounts that can pay: active, in the asset currency and of a writable owner; BROKERAGE first (spec 102 FR 36).
  const eligible = useMemo(() => {
    if (!asset || !accountsQuery.data) {
      return [];
    }

    const archivedOwners = new Set(
      accountsQuery.data.owners
        .filter((owner) => owner.archived)
        .map((owner) => owner.id),
    );

    return accountsQuery.data.accounts
      .filter(
        (account) =>
          account.status === "ACTIVE" &&
          account.currency === asset.currency &&
          !archivedOwners.has(account.ownerId),
      )
      .sort(byBrokerageThenName);
  }, [asset, accountsQuery.data]);

  const initial = useMemo(() => {
    if (!asset || !accountsQuery.data) {
      return undefined;
    }
    if (isEditing) {
      return operation ? stateFromOperation(operation) : undefined;
    }

    // Spec 139 FR 18: "Record purchase" opens the form with the price and quantity of the recommendation.
    const created = {
      ...createInitialState(
        (goal
          ? eligible.find((account) => account.id === params.goalFromAccountId)
              ?.id
          : undefined) ?? eligible[0]?.id,
      ),
      quantity: params.quantity ?? "",
      unitPrice: params.unitPrice ?? "",
    };

    // Spec 168 FR 16: the date of the item; the quantity and the unit price are typed by the user.
    return goal && params.goalDate
      ? { ...created, date: new Date(params.goalDate) }
      : created;
  }, [asset, accountsQuery.data, isEditing, operation, eligible, goal]);

  // Spec 108: the "Evento" segment. An event being edited and a suggestion open straight into it.
  const [eventPicked, setEventPicked] = useState(false);
  const [edited, setEdited] = useState<OperationFormState>();
  const [submitted, setSubmitted] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  // The account list can arrive after the form started (a cached list is refreshed): a new operation takes the first
  // eligible account while none was chosen.
  const base = edited ?? initial;
  const state =
    base && !isEditing && !base.accountId && eligible[0]
      ? { ...base, accountId: eligible[0].id }
      : base;
  const isDirty = !!edited && !!initial && !isSameState(edited, initial);

  const createMutation = useMutation({
    cacheKey: [useCases.createInvestmentOperationUseCase.uniqueName],
    fetch: useCases.createInvestmentOperationUseCase.execute,
  });
  const updateMutation = useMutation({
    cacheKey: [useCases.updateInvestmentOperationUseCase.uniqueName],
    fetch: useCases.updateInvestmentOperationUseCase.execute,
  });
  const deleteMutation = useMutation({
    cacheKey: [useCases.deleteInvestmentOperationUseCase.uniqueName],
    fetch: useCases.deleteInvestmentOperationUseCase.execute,
  });

  useEffect(() => {
    if (
      createMutation.status === "success" ||
      updateMutation.status === "success" ||
      deleteMutation.status === "success"
    ) {
      void invalidateInvestments();
      if (inboxItemId) {
        // Spec 168 FR 17: the API recalculated the goal item in the same request.
        void invalidateInbox();
      }
      closeModal();
    }
  }, [createMutation.status, updateMutation.status, deleteMutation.status]);

  const preview = useMemo(() => {
    if (!asset || !state) {
      return undefined;
    }

    const quantity = parseDecimal(state.quantity);
    const price = parseDecimal(state.unitPrice);

    if (
      quantity === null ||
      quantity <= ZERO ||
      price === null ||
      price <= ZERO
    ) {
      return undefined;
    }

    return previewOperation(
      asset.operations.filter((item) => item.id !== params.id),
      {
        date: todayCalendarDate(state.date),
        fees: state.fees.map((fee) => fee.amountCents),
        quantity: state.quantity,
        type: state.type,
        unitPrice: state.unitPrice,
      },
      // Spec 108: the events of the history floor to whole units for B3 stocks and REITs.
      asset.assetClass,
    );
  }, [asset, state, params.id]);

  // Spec 115 section 8: a sale that zeroes the position ends the active series of the asset (the API applies it too).
  const endsPosition =
    state?.type === InvestmentOperationType.SELL &&
    !!preview &&
    !preview.insufficient &&
    parseDecimal(preview.quantityAfter) === ZERO;
  const seriesQuery = useQuery({
    cacheKey: [...investmentKeys.all(), "income-series-list", params.assetId],
    enabled: endsPosition,
    fetch: async () =>
      useCases.getInvestmentIncomeSeriesUseCase.execute(params.assetId),
  });
  const plannedQuery = useQuery({
    cacheKey: [
      ...investmentKeys.all(),
      "incomes",
      params.assetId,
      InvestmentIncomeStatus.PLANNED,
    ],
    enabled: endsPosition,
    fetch: async () =>
      useCases.getInvestmentIncomesUseCase.execute({
        assetId: params.assetId,
        limit: 50,
        status: InvestmentIncomeStatus.PLANNED,
      }),
  });
  const seriesWarnings = endsPosition
    ? (seriesQuery.data ?? [])
        .filter((item) => !item.endedAt)
        .map((item) => ({
          count: (plannedQuery.data?.items ?? []).filter(
            (income) =>
              income.seriesId === item.id &&
              !!state &&
              income.paymentDate >= todayCalendarDate(state.date),
          ).length,
          type: item.type,
        }))
    : [];

  const eventMode =
    eventPicked ||
    !!params.suggestionId ||
    (!!operation && isInvestmentEvent(operation.type));
  // Fixed income has no events (FR 2) and a buy or sell being edited cannot become one.
  const canPickEvent =
    !!asset &&
    asset.assetClass !== InvestmentAssetClass.FIXED_INCOME &&
    (!isEditing || eventMode);
  // An operation that points to an account the user cannot reach is read-only (spec 102 section 4).
  const accountUnreachable =
    isEditing &&
    !!operation?.generateTransaction &&
    !!operation.accountId &&
    !!accountsQuery.data &&
    !accountsQuery.data.accounts.some(
      (account) => account.id === operation.accountId,
    );
  const archived = asset?.status === "ARCHIVED";
  const readOnly = accountUnreachable || archived;

  const errors = submitted && state ? validate(state) : undefined;
  const failure = getInvestmentErrorMessage(
    createMutation.error ?? updateMutation.error ?? deleteMutation.error,
    (day) => formatDay(day, localeTag),
  );
  const insufficient =
    state?.type === InvestmentOperationType.SELL && !!preview?.insufficient;

  function update(next: OperationFormState) {
    setEdited(next);
  }

  function onSave() {
    setSubmitted(true);

    if (!state || !asset || readOnly || insufficient) {
      return;
    }
    if (hasErrors(validate(state))) {
      return;
    }

    if (isEditing) {
      updateMutation.mutate(toUpdateParams(params.id!, state));
      return;
    }

    createMutation.mutate({
      ...toCreateParams(asset.id, state),
      inboxItemId,
    });
  }

  // Spec 168 FR 16: a chip sets the gross: it keeps the typed quantity and prices it, or buys one unit.
  function onGoalAmount(cents: number) {
    if (!state) {
      return;
    }
    const quantity = parseDecimal(state.quantity);

    if (quantity === null || quantity <= ZERO) {
      update({
        ...state,
        quantity: "1",
        unitPrice: (cents / 100).toFixed(2),
      });

      return;
    }
    update({
      ...state,
      unitPrice: (
        cents /
        100 /
        Number(state.quantity.replace(",", "."))
      ).toFixed(6),
    });
  }

  // "Guardar em" switches the destination: another investment reopens this form on it, an account opens the
  // transfer form, both keeping the amount and the date.
  function onGoalDestination(source: {
    id: string;
    kind: "ACCOUNT" | "ASSET";
  }) {
    if (!state || !goal || !params.inboxItemId) {
      return;
    }
    const target = buildGoalTarget({
      amount: preview?.totals.gross ?? (Number(params.goalAmount) || 0),
      context: params.goalContext as string,
      date: state.date.toISOString(),
      description: params.goalDescription ?? "",
      destination: source,
      fromAccountId: state.accountId ?? "",
      inboxItemId: params.inboxItemId,
      ownerId: params.ownerId ?? "",
    });

    replaceModal(target.modal, target.params);
  }

  function onClose() {
    if (isDirty) {
      setDiscardOpen(true);
      return;
    }
    closeModal();
  }

  // Fix 18 FR 7: a calculated BUY cannot be dated after the maturity; every other operation stays limited to today.
  const maxDate =
    asset?.fixedIncome && operation?.type === InvestmentOperationType.BUY
      ? fixedIncomeDateRange(asset.fixedIncome, asset.operations, new Date())
          .maxContribution
      : new Date();

  return {
    accountError: errors?.account,
    accountId: state?.accountId,
    accountOptions: eligible.map((account) => ({
      label: `${account.name} · ${account.currency}`,
      value: account.id,
    })),
    asset,
    availableQuantity: preview?.availableQuantity,
    canPickEvent,
    currency: asset?.currency ?? "BRL",
    date: state?.date ?? new Date(),
    deleteOpen,
    discardOpen,
    eventMode,
    failure,
    feeErrors: errors?.feeDescriptions ?? {},
    feeKinds: Object.values(InvestmentFeeKind),
    fees: state?.fees ?? ([] as FeeRow[]),
    fxRate: state?.fxRate ?? "",
    fxRateError: errors?.fxRate,
    fxRatePlaceholder: asset?.fx?.rate ?? "",
    generate: state?.generate ?? true,
    goalPanel: goal
      ? {
          amountCents: preview?.totals.gross ?? 0,
          goal,
          itemAmount: Number(params.goalAmount) || 0,
          // Chips price in reais: only for a BRL asset.
          onAmount: asset?.currency === "BRL" ? onGoalAmount : undefined,
          onSelect: onGoalDestination,
          selectedId: params.assetId,
        }
      : undefined,
    insufficient,
    isDeleting: deleteMutation.isFetching,
    isEditing,
    isLoading: !state && !isNotFound,
    isNotFound,
    isSaving: createMutation.isFetching || updateMutation.isFetching,
    maxDate,
    onAccountChange: (value: string) =>
      state && update({ ...state, accountId: value }),
    onAddFee: () => state && update(addFee(state)),
    onClose,
    onDateChange: (value?: Date) =>
      state && value && update({ ...state, date: value }),
    onDeleteCancel: () => setDeleteOpen(false),
    onDeleteConfirm: () => {
      setDeleteOpen(false);
      deleteMutation.mutate(params.id!);
    },
    onDeleteOpen: () => setDeleteOpen(true),
    onDiscardCancel: () => setDiscardOpen(false),
    onDiscardConfirm: () => closeModal(),
    onFeeAmountChange: (key: string, cents: number) =>
      state && update(updateFee(state, key, { amountCents: cents })),
    onFeeDescriptionChange: (key: string, description: string) =>
      state && update(updateFee(state, key, { description })),
    onFeeKindChange: (key: string, kind: string) =>
      state &&
      update(updateFee(state, key, { kind: kind as InvestmentFeeKind })),
    onFeeRemove: (key: string) => state && update(removeFee(state, key)),
    onFxRateChange: (value: string) =>
      state && update({ ...state, fxRate: value }),
    onGenerateChange: (value: boolean) =>
      state && update({ ...state, generate: value }),
    onQuantityChange: (value: string) =>
      state && update({ ...state, quantity: value }),
    onSave,
    onTypeChange: (value: string) => {
      setEventPicked(value === EVENT_SEGMENT);

      if (state && value !== EVENT_SEGMENT) {
        update({ ...state, type: value as InvestmentOperationType });
      }
    },
    onUnitPriceChange: (value: string) =>
      state && update({ ...state, unitPrice: value }),
    operation,
    preview,
    quantity: state?.quantity ?? "",
    quantityError: errors?.quantity,
    readOnly,
    readOnlyKey: readOnlyKeyOf(accountUnreachable, archived),
    saveLabelKey: (state?.type === InvestmentOperationType.SELL
      ? "investment.form.operation.saveSell"
      : "investment.form.operation.saveBuy") as TranslationKeys,
    seriesWarnings,
    showFxRate: !!asset && asset.currency !== "BRL",
    titleKey: (isEditing
      ? "investment.form.operation.editTitle"
      : "investment.form.operation.newTitle") as TranslationKeys,
    type: eventMode
      ? EVENT_SEGMENT
      : (state?.type ?? InvestmentOperationType.BUY),
    unitPrice: state?.unitPrice ?? "",
    unitPriceError: errors?.unitPrice,
  };
}

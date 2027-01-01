import { useIsFocused } from "@react-navigation/native";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { TextInput } from "react-native";

import {
  buildSavedLookups,
  recordSavedTransaction,
  revalidateDescriptionDictionary,
  SavedTransactionInput,
  useDescriptionDictionary,
} from "@application/descriptionDictionary";
import CreditCardOverviewDTO from "@application/dto/financial/CreditCardOverviewDTO";
import TagDTO from "@application/dto/financial/TagDTO";
import TransactionDTO from "@application/dto/financial/TransactionDTO";
import OwnerDTO from "@application/dto/user/OwnerDTO";
import { financeKeys } from "@application/queryKeys/financeKeys";
import { useCases } from "@application/useCases";
import { formatAmount } from "@components/AmountText/formatAmount";
import {
  InboxItemNotOpen,
  RecurrenceHasPaidOccurrences,
  SeriesManagedByRoutine,
} from "@domain/entities/errors";
import {
  CurrencyCode,
  DEFAULT_CURRENCY,
} from "@domain/entities/financial/Currency";
import {
  DescriptionDictionaryEntity,
  DescriptionDictionaryEntry,
} from "@domain/entities/financial/DescriptionDictionaryEntity";
import {
  RecurrenceFrequency,
  RecurrenceScope,
} from "@domain/entities/financial/RecurrenceEntity";
import { TransactionType } from "@domain/entities/financial/TransactionEntity";
import {
  getCachedFetcherData,
  refetchStaleFetcherData,
  useMutation,
  useQuery,
} from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import { useLocaleTag } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import { toTreeNodes } from "@presentation/utils/categoryTreeNodes";
import invalidateInbox from "@screens/Financial/hooks/invalidateInbox";
import useActiveOwners from "@screens/Financial/hooks/useActiveOwners";
import {
  installmentInvoiceRange,
  installmentPreview,
  isValidInstallmentCount,
} from "@screens/Financial/models/installments";
import { dueDateOf } from "@screens/Financial/models/invoiceMonth";
import { buildInvoiceOptions } from "@screens/Financial/models/invoiceOptions";
import {
  archivedOwnerIds,
  personalOwnerId,
} from "@screens/Financial/models/ownerOptions";
import {} from "@screens/Financial/models/recurrence";
import type { TransactionsData } from "@screens/Financial/Transactions/models/transactionsData";
import openTransactionModal from "@screens/Financial/Transactions/pending/openTransactionModal";
import {
  consumeRetryDraft,
  newPendingId,
  setRetryDraft,
} from "@screens/Financial/Transactions/pending/pendingChanges";
import runPendingChange from "@screens/Financial/Transactions/pending/runPendingChange";
import { invalidateAfterWrite } from "@screens/Financial/Transactions/pending/writeCache";
import { getFinancialErrorMessageKey } from "@screens/Financial/utils/financialErrorMessage";
import {
  INBOX_SOURCE_AUTOMATION,
  INBOX_SOURCE_FINANCING,
  INBOX_SOURCE_REINVESTMENT,
} from "@screens/Financial/utils/inboxSource";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import useRoutineQuery from "@screens/Routine/hooks/useRoutineQuery";
import { decimalStringToCents } from "@utils/money";

import { buildDescriptionSuggestions } from "../models/descriptionSuggestions";
import NewTransactionUIModel from "../models/NewTransactionUIModel";
import {
  buildDeleteTarget,
  buildPendingRow,
} from "../models/pendingTransaction";
import {
  buildRecurringSave,
  lockedHelperKey,
  recurrenceLocks,
} from "../models/recurrenceEdit";
import {
  applySuggestion,
  calendarDayOf,
  changeCard,
  changeDate,
  changeInstallmentsOn,
  changeInvoiceMonth,
  changeOwner,
  changePaid,
  changePayWith,
  changeProjected,
  changeRepeatOn,
  changeType,
  chipCategories,
  createInitialState,
  effectiveInvoiceMonth,
  inboxInitialState,
  InvoiceContext,
  isSameState,
  normalizeDate,
  pickNewRecordId,
  resetForNext,
  stateFromDto,
  toCreateInstallmentParams,
  toCreateParams,
  toCreateRecurrenceParams,
  toUpdateParams,
  TransactionFormState,
  validate,
} from "../models/transactionFormState";
import useTripFieldViewModel from "./useTripFieldViewModel";

// The entry adds `onTransferType` (the modal owns the swap to the transfer form).
export type NewTransactionVM = ReturnType<typeof useNewTransactionViewModel> & {
  onTransferType: () => void;
};

// Spec 165 FR 5: the modal banner names the inbox source; a raw token name/source text comes as text, the two
// standard sources come as markers and are translated by the View.
interface InboxBanner {
  key?: TranslationKeys;
  text?: string;
}

// Spec 162 FR 20: the wallets of the trip come first in the account picker, marked as such.
export function withWalletsFirst<
  T extends { descriptionKey?: TranslationKeys; value: string },
>(options: T[], walletIds: string[]): T[] {
  if (walletIds.length === 0) {
    return options;
  }

  const wallets = options
    .filter((option) => walletIds.includes(option.value))
    .map((option) => ({
      ...option,
      descriptionKey: "travel.currency.wallets" as TranslationKeys,
    }));

  return [
    ...wallets,
    ...options.filter((option) => !walletIds.includes(option.value)),
  ];
}

function cachedMonthLists() {
  return getCachedFetcherData<TransactionsData>(
    financeKeys.transactions.list(),
  ).filter((data) => !!data.items);
}

// Live hints of Card mode (spec 029 FR 30): which invoice the purchase lands on, whether it passes
// the limit (non-blocking) and whether that invoice is already paid (blocks saving). Spec 095: the invoice is the
// one the user chose, or the one the date computes; `invoiceField` carries the three options of the picker and is
// absent for a recurring card transaction, which follows the date (FR 12).
function cardHintsOf(
  state: TransactionFormState | undefined,
  uiModel: NewTransactionUIModel | undefined,
  overview: CreditCardOverviewDTO | undefined,
  existing: TransactionDTO | undefined,
  followsDate: boolean,
) {
  const none = {
    invoiceField: undefined,
    invoiceHint: undefined,
    isInvoicePaid: false,
    monthDate: undefined,
    overLimitCents: 0,
  };
  const card =
    state?.payWith === "CARD" ? uiModel?.card(state.creditCardId) : undefined;

  if (!state || !card) {
    return none;
  }

  const day = calendarDayOf(state.date);
  const month = effectiveInvoiceMonth(state, card.closingDay);
  const summary = overview?.cards.find((item) => item.card.id === card.id);
  const paid = (summary?.closedInvoices ?? []).some(
    (invoice) => invoice.referenceMonth === month && invoice.status === "PAID",
  );
  // The purchase being edited already counts in `used`: give its value back before comparing.
  const stored =
    existing?.creditCardId === card.id
      ? decimalStringToCents(existing.value)
      : 0;
  const available = summary ? summary.available + stored : undefined;
  const [year, monthNumber] = month.split("-").map(Number);
  const options = buildInvoiceOptions({
    card,
    date: day,
    storedMonth:
      existing?.creditCardId === card.id ? existing.invoiceMonth : undefined,
    summary,
    today: calendarDayOf(new Date()),
  });

  return {
    invoiceField: followsDate
      ? undefined
      : {
          computedMonth: options.find((option) => option.isComputed)!.month,
          options,
          value: month,
        },
    invoiceHint: {
      due: dueDateOf(month, card.closingDay, card.dueDay),
      month,
    },
    isInvoicePaid: paid,
    monthDate: new Date(year, monthNumber - 1, 1),
    overLimitCents:
      available === undefined ? 0 : Math.max(0, state.amountCents - available),
  };
}

async function fetchByOwners<T>(
  owners: OwnerDTO[],
  execute: (ownerIds: string[]) => Promise<T>,
) {
  return execute(owners.map((owner) => owner.id));
}

// The row being edited, from a month the screen already holds: no request at all.
function findCachedRow(id: string | undefined): TransactionDTO | undefined {
  if (!id) {
    return undefined;
  }
  for (const data of cachedMonthLists()) {
    const item = data.items.find((row) => row.id === id);

    if (item) {
      return item.dto;
    }
  }

  return undefined;
}

function inboxAmountOf(value?: string) {
  const amount = Number(value);

  return Number.isFinite(amount) && amount > 0 ? Math.round(amount) : 0;
}

function inboxBannerOf(source?: string): InboxBanner {
  if (source === INBOX_SOURCE_FINANCING) {
    return { key: "financial.inbox.source.financing" };
  }
  if (source === INBOX_SOURCE_REINVESTMENT) {
    return { key: "financial.inbox.source.reinvestment" };
  }
  if (!source || source === INBOX_SOURCE_AUTOMATION) {
    return { key: "financial.inbox.source.api" };
  }

  return { text: source };
}

// The "Installments" block of Card mode (spec 030 FR 1-3, 8.1): count, split preview and first/last invoice.
// Only when creating: an existing purchase is edited as an installment through its own sheet.
function installmentsOf(
  state: TransactionFormState | undefined,
  cardHints: ReturnType<typeof cardHintsOf>,
  isEditing: boolean,
  error: TranslationKeys | undefined,
) {
  // A projected purchase can't be split (spec 096 FR 15).
  const visible =
    !!state && state.payWith === "CARD" && !isEditing && !state.projected;
  const enabled = visible && !!state && state.installmentsOn;
  const count = state?.installmentsCount ?? 0;
  const valid =
    enabled &&
    isValidInstallmentCount(count) &&
    (state?.amountCents ?? 0) >= count;

  return {
    count,
    countText: count > 0 ? String(count) : "",
    enabled,
    error,
    preview: valid ? installmentPreview(state!.amountCents, count) : undefined,
    range:
      valid && cardHints.invoiceHint
        ? installmentInvoiceRange(cardHints.invoiceHint.month, count)
        : undefined,
    visible,
  };
}

// A trip id is a uuid; anything else in the URL is ignored.
function isTripParam(value?: string): value is string {
  return !!value && /^[0-9a-f-]{36}$/i.test(value);
}

// `YYYY-MM-DD` as a local calendar day; anything else as an ISO instant.
function parseInboxDate(value?: string) {
  if (!value) {
    return undefined;
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const date = match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : new Date(value);

  return Number.isNaN(date.getTime()) ? undefined : date;
}

// The months the Transactions screen holds in memory (one entry per month and owner set). Never fetches.
// Spec 129: the account or card of a dictionary entry, as the lookups name it.
function sourceOf(
  dictionary: DescriptionDictionaryEntity | undefined,
  entry: DescriptionDictionaryEntry,
) {
  if (entry.creditCardId) {
    return dictionary?.lookups.cards[entry.creditCardId];
  }

  return entry.accountId
    ? dictionary?.lookups.accounts[entry.accountId]
    : undefined;
}

// Tags of the chosen owner by usage, then name (spec 043 FR 14/15).
function suggestTags(tags: TagDTO[], ownerId?: string) {
  return tags
    .filter((tag) => !!ownerId && tag.scopeOwnerIds.includes(ownerId))
    .sort(
      (a, b) =>
        b.usageCount - a.usageCount ||
        a.name.toLowerCase().localeCompare(b.name.toLowerCase()),
    )
    .map((tag) => ({
      id: tag.id,
      label: tag.name,
      meta: tag.usageCount > 0 ? String(tag.usageCount) : undefined,
    }));
}

function useNewTransactionViewModel() {
  const { closeModal, openModal, replaceModal } = useModalNavigation();
  const params = useLocalSearchParams<{
    // Spec 165 FR 5: the prefilled transaction modal of an open inbox item ("Record").
    accountId?: string;
    amount?: string;
    // Spec 144: opened from a trip, whose id every new row carries (the trip is locked in the form).
    // Spec 151 FR 15: "Record payment" of a booking: the title is the description and the amount left the value.
    bookingTitle?: string;
    bookingValue?: string;
    categoryId?: string;
    creditCardId?: string;
    date?: string;
    description?: string;
    // Spec 167: the financing of a FINANCING "To record" item (the panel of the right column).
    financingId?: string;
    id?: string;
    inboxItemId?: string;
    inboxSource?: string;
    // A PROJECTED occurrence of a series is opened by series + number + its month (spec 034 FR 16).
    month?: string;
    occurrenceNumber?: string;
    // The scope owner the form was opened from (spec 050); ignored when it is not a known owner.
    ownerId?: string;
    recurrenceId?: string;
    // Set by "Try again" of a failed change (spec 061): the form starts from the draft the user had typed.
    retry?: string;
    tripBookingId?: string;
    tripCurrency?: string;
    tripId?: string;
    tripName?: string;
    type?: string;
  }>();
  const inboxItemId = params.inboxItemId;
  const lockedTripId = isTripParam(params.tripId) ? params.tripId : undefined;
  const lockedTripName = lockedTripId ? params.tripName : undefined;
  const lockedBookingId = lockedTripId ? params.tripBookingId : undefined;
  const bookingValue = Number(params.bookingValue);
  const isProjected = !!params.recurrenceId && !params.id;
  const isEditing = !!params.id || isProjected;
  const isFocused = useIsFocused();

  const owners = useActiveOwners();
  const accounts = useQuery({
    cacheKey: financeKeys.accounts.raw(),
    enabled: !!owners.data,
    fetch: async () =>
      fetchByOwners(owners.data!, useCases.getFinancialAccountsUseCase.execute),
  });
  const cards = useQuery({
    cacheKey: financeKeys.creditCards.raw(),
    enabled: !!owners.data,
    fetch: async () =>
      fetchByOwners(
        owners.data!,
        useCases.getFinancialCreditCardsUseCase.execute,
      ),
  });
  // The overview carries the available limit and the paid invoices used by the live hints.
  const overview = useQuery({
    cacheKey: financeKeys.creditCardsOverview.raw(),
    enabled: !!owners.data,
    fetch: async () =>
      fetchByOwners(
        owners.data!,
        useCases.getFinancialCreditCardsOverviewUseCase.execute,
      ),
  });
  const categories = useQuery({
    cacheKey: financeKeys.categories.raw(),
    enabled: !!owners.data,
    fetch: async () =>
      fetchByOwners(
        owners.data!,
        useCases.getFinancialCategoriesUseCase.execute,
      ),
  });
  // Suggestions of the Tags field. A failed load is not an error: the field still creates tags (FR 20).
  const tags = useQuery({
    cacheKey: financeKeys.tags.raw(),
    enabled: !!owners.data,
    fetch: async () =>
      fetchByOwners(owners.data!, useCases.getFinancialTagsUseCase.execute),
  });
  // Rows open from a month the Transactions screen already holds (spec 075). Only a row opened from elsewhere (Home,
  // an invoice) is read on its own, by id (spec 077).
  const [cachedExisting] = useState(() =>
    isEditing && !isProjected ? findCachedRow(params.id) : undefined,
  );
  // `null` once the API says the row is missing or not readable.
  const transactions = useQuery({
    cacheKey: financeKeys.transactions.raw("byId", params.id ?? ""),
    enabled: isEditing && !isProjected && !cachedExisting && !!owners.data,
    fetch: async () =>
      useCases.getFinancialTransactionByIdUseCase.execute({
        id: params.id!,
        ownerIds: owners.data!.map((owner) => owner.id),
      }),
  });

  const projections = useQuery({
    cacheKey: financeKeys.projections.raw(params.month ?? ""),
    enabled: isProjected && !!params.month && !!owners.data,
    fetch: async () =>
      useCases.getFinancialProjectionsUseCase.execute({
        from: params.month!,
        ownerIds: owners.data!.map((owner) => owner.id),
        to: params.month!,
      }),
  });

  const uiModel = useMemo(
    () =>
      owners.data && accounts.data && categories.data
        ? new NewTransactionUIModel({
            accounts: accounts.data,
            cards: cards.data,
            categories: categories.data,
            owners: owners.data,
          })
        : undefined,
    [owners.data, accounts.data, cards.data, categories.data],
  );

  const projectedExisting = projections.data
    ?.find(
      (item) =>
        item.recurrenceId === params.recurrenceId &&
        item.occurrenceNumber === Number(params.occurrenceNumber),
    )
    ?.toTransactionDTO();
  const existing = isProjected
    ? projectedExisting
    : (cachedExisting ?? transactions.data ?? undefined);
  const isRecurring = isEditing && !!existing?.recurrenceId;
  // The series (end date, frequency) of the occurrence being edited.
  const seriesList = useQuery({
    cacheKey: financeKeys.recurrences.raw(),
    enabled: isRecurring && !!owners.data,
    fetch: async () =>
      useCases.getFinancialRecurrencesUseCase.execute({
        ownerIds: owners.data!.map((owner) => owner.id),
      }),
  });
  const series = seriesList.data?.find(
    (item) => item.id === existing?.recurrenceId,
  );
  const isSeriesMissing = isRecurring && !!seriesList.data && !series;
  const isNotFound =
    (isProjected
      ? !!projections.data && !projectedExisting
      : isEditing && !cachedExisting && transactions.data === null) ||
    isSeriesMissing;
  // An installment is edited through its own sheet (spec 030): hand over instead of opening this form.
  const isInstallment = isEditing && !!existing?.installmentPlanId;
  // Spec 119: a part of a split is edited through its split (the form of the whole group).
  const splitId = isEditing ? existing?.splitId : undefined;
  // The account debit row of an early payment is edited on the card (spec 032 FR 35): hand over as well.
  const earlyPayment = isEditing ? existing?.earlyPayment : undefined;
  // A card purchase can be refunded from its own sheet (spec 032 FR 21).
  const canRefund =
    isEditing &&
    !!existing?.creditCardId &&
    !existing.installmentPlanId &&
    existing.type === "EXPENSE" &&
    !existing.systemKey;

  useEffect(() => {
    if (isInstallment) {
      replaceModal("edit_installment", { id: params.id });
    }
  }, [isInstallment]);

  useEffect(() => {
    if (splitId) {
      replaceModal("add_new_transaction", { splitId });
    }
  }, [splitId]);

  useEffect(() => {
    if (earlyPayment) {
      replaceModal("card_early_payment", {
        creditCardId: earlyPayment.creditCardId,
        id: earlyPayment.id,
        invoiceMonth: earlyPayment.invoiceMonth,
      });
    }
  }, [earlyPayment?.id]);

  const initial = useMemo(() => {
    if (!uiModel || !owners.data || !accounts.data) {
      return undefined;
    }
    if (isEditing) {
      if (!existing || (existing.recurrenceId && !series)) {
        return undefined;
      }

      return stateFromDto(existing, series);
    }

    const ownerId =
      owners.data.find((owner) => owner.id === params.ownerId)?.id ??
      personalOwnerId(owners.data) ??
      owners.data[0].id;

    if (inboxItemId) {
      return inboxInitialState({
        accounts: accounts.data,
        cards: cards.data ?? [],
        categories: categories.data ?? [],
        inbox: {
          accountId: params.accountId,
          amountCents: inboxAmountOf(params.amount),
          categoryId: params.categoryId,
          creditCardId: params.creditCardId,
          date: parseInboxDate(params.date),
          description: params.description ?? "",
          ownerId,
          type:
            params.type === TransactionType.INCOME
              ? TransactionType.INCOME
              : TransactionType.EXPENSE,
        },
        now: new Date(),
      });
    }

    const created = createInitialState({
      accounts: accounts.data,
      card: uiModel.card(params.creditCardId),
      now: new Date(),
      ownerId,
    });

    return lockedBookingId
      ? {
          ...created,
          amountCents: bookingValue > 0 ? bookingValue : 0,
          description: params.bookingTitle ?? "",
        }
      : created;
  }, [
    lockedBookingId,
    bookingValue,
    params.bookingTitle,
    params.inboxItemId,
    params.amount,
    params.date,
    params.description,
    params.type,
    params.categoryId,
    params.accountId,
    uiModel,
    owners.data,
    accounts.data,
    cards.data,
    categories.data,
    isEditing,
    existing,
    series,
    params.creditCardId,
    params.ownerId,
  ]);

  const [retryDraft] = useState(() =>
    params.retry ? consumeRetryDraft() : undefined,
  );
  const [edited, setEdited] = useState<TransactionFormState | undefined>(
    retryDraft,
  );
  // Spec 039: after "Save and add another" the reset form is the new baseline, so closing it untouched is not "dirty".
  const [baseline, setBaseline] = useState<TransactionFormState>();
  const [isSaved, setSaved] = useState(false);
  // What the success of the running save does: leave the modal, or reset it for the next transaction.
  const saveIntent = useRef<"close" | "next">("close");
  const amountInputRef = useRef<TextInput>(null);
  // Which occurrences an edit of a recurring row reaches (spec 034 FR 19); changing it starts from the stored values.
  const [scope, setScope] = useState<RecurrenceScope>("ONLY_THIS");
  const [deleteScope, setDeleteScope] = useState<RecurrenceScope>("ONLY_THIS");
  const [isAllDeleteOpen, setAllDeleteOpen] = useState(false);
  const [isPaidDeleteDismissed, setPaidDeleteDismissed] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [isDiscardDialogOpen, setDiscardDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [pendingCreate, setPendingCreate] = useState<"account" | "category">();
  const knownIds = useRef<string[]>([]);

  const state = edited ?? initial;
  const reference = baseline ?? initial;
  const isDirty = !!edited && !!reference && !isSameState(edited, reference);

  const mostUsed = useQuery({
    cacheKey: [
      useCases.getMostUsedFinancialCategoriesUseCase.uniqueName,
      state?.ownerId ?? "",
      state?.type ?? "",
    ],
    enabled: !!state,
    fetch: async () =>
      useCases.getMostUsedFinancialCategoriesUseCase.execute({
        ownerId: state!.ownerId,
        type: state!.type,
      }),
  });

  // Spec 129: the suggestions come from the dictionary stored on the device (never fetched while typing); create mode
  // only. Opening the modal revalidates it in the background (a cheap 304), so the UI never waits for the network.
  const allOwners = useOwners().data;
  const dictionary = useDescriptionDictionary();
  const localeTag = useLocaleTag();
  const typedDescription = state?.description ?? "";

  useEffect(() => {
    if (!isEditing) {
      void revalidateDescriptionDictionary();
    }
  }, []);

  const descriptionSuggestions = useMemo(
    () =>
      isEditing
        ? []
        : buildDescriptionSuggestions({
            archivedOwnerIds: archivedOwnerIds(allOwners ?? []),
            dictionary,
            query: typedDescription,
          }),
    [allOwners, dictionary, isEditing, typedDescription],
  );

  const createMutation = useMutation({
    cacheKey: [useCases.createFinancialTransactionUseCase.uniqueName],
    fetch: useCases.createFinancialTransactionUseCase.execute,
  });
  const createPlanMutation = useMutation({
    cacheKey: [useCases.createFinancialInstallmentPlanUseCase.uniqueName],
    fetch: useCases.createFinancialInstallmentPlanUseCase.execute,
  });
  const updateMutation = useMutation({
    cacheKey: [useCases.updateFinancialTransactionUseCase.uniqueName],
    fetch: useCases.updateFinancialTransactionUseCase.execute,
  });
  const deleteMutation = useMutation({
    cacheKey: [useCases.deleteFinancialTransactionUseCase.uniqueName],
    fetch: useCases.deleteFinancialTransactionUseCase.execute,
  });
  const createRecurrenceMutation = useMutation({
    cacheKey: [useCases.createFinancialRecurrenceUseCase.uniqueName],
    fetch: useCases.createFinancialRecurrenceUseCase.execute,
  });
  const updateRecurrenceMutation = useMutation({
    cacheKey: [useCases.updateFinancialRecurrenceUseCase.uniqueName],
    fetch: useCases.updateFinancialRecurrenceUseCase.execute,
  });
  const splitRecurrenceMutation = useMutation({
    cacheKey: [useCases.splitFinancialRecurrenceUseCase.uniqueName],
    fetch: useCases.splitFinancialRecurrenceUseCase.execute,
  });
  const materializeMutation = useMutation({
    cacheKey: [useCases.materializeFinancialOccurrenceUseCase.uniqueName],
    fetch: useCases.materializeFinancialOccurrenceUseCase.execute,
  });
  const deleteOccurrenceMutation = useMutation({
    cacheKey: [useCases.deleteFinancialOccurrenceUseCase.uniqueName],
    fetch: useCases.deleteFinancialOccurrenceUseCase.execute,
  });
  const deleteRecurrenceMutation = useMutation({
    cacheKey: [useCases.deleteFinancialRecurrenceUseCase.uniqueName],
    fetch: useCases.deleteFinancialRecurrenceUseCase.execute,
  });
  const mutations = [
    createMutation,
    createPlanMutation,
    updateMutation,
    deleteMutation,
    createRecurrenceMutation,
    updateRecurrenceMutation,
    splitRecurrenceMutation,
    materializeMutation,
    deleteOccurrenceMutation,
    deleteRecurrenceMutation,
  ];

  useEffect(() => {
    if (!mutations.some((mutation) => mutation.status === "success")) {
      return;
    }
    // These writes do not go through runPendingChange: mark what they touched stale (data stays fresh 30 s). They can
    // reach rows in any month, so every month; an installment plan alone leaves the projections as they are.
    // The Transactions screen refetches it on regaining focus, right after this modal closes.
    // Spec 129 FR 11: installment plans and recurring series teach the dictionary too (one installment / one row).
    if (!isEditing && state) {
      let seriesAmount: number | undefined;

      if (createPlanMutation.status === "success") {
        seriesAmount = Math.round(
          state.amountCents / Math.max(1, state.installmentsCount),
        );
      } else if (createRecurrenceMutation.status === "success") {
        seriesAmount = state.amountCents;
      }
      const learned =
        seriesAmount === undefined
          ? undefined
          : savedInputOf(state, seriesAmount);

      if (learned) {
        void recordSavedTransaction(learned);
      }
    }

    const onlyInstallmentPlan = mutations
      .filter((mutation) => mutation.status === "success")
      .every((mutation) => mutation === createPlanMutation);

    void invalidateAfterWrite(
      {
        invoiceMonths: "all",
        listMonths: "all",
        projections: !onlyInstallmentPlan,
      },
      { refetch: false },
    );
    // Spec 165 FR 6: recording closes the inbox item everywhere at once (Home group, inbox screen and menu badge).
    if (inboxItemId) {
      void invalidateInbox();
    }
    if (saveIntent.current === "next" && state) {
      const next = resetForNext(state);

      saveIntent.current = "close";
      setEdited(next);
      setBaseline(next);
      setSubmitted(false);
      setSaved(true);
      // Back to idle, so the next success is detected again.
      mutations.forEach((mutation) => mutation.reset());
      amountInputRef.current?.focus();
      // Tags created by the save show up as suggestions for the next entry.
      tags.refetch();

      return;
    }
    closeModal();
  }, [mutations.map((mutation) => mutation.status).join(",")]);

  // Spec 165 FR 6/7: the item was recorded or discarded elsewhere (409 INBOX_ITEM_NOT_OPEN): show the message, close
  // and refresh the inbox, Home and transactions so the item disappears. No transaction was created.
  const inboxConflict =
    !!inboxItemId && createMutation.error instanceof InboxItemNotOpen;

  useEffect(() => {
    if (!inboxConflict) {
      return;
    }
    void invalidateInbox();
    void invalidateAfterWrite(
      { invoiceMonths: "all", listMonths: "all", projections: true },
      { refetch: true },
    );
    closeModal();
  }, [inboxConflict]);

  // Records created in the stacked create sheet appear on return: refetch the stale ones on focus.
  useEffect(() => {
    if (isFocused) {
      refetchStaleFetcherData([
        financeKeys.accounts.all(),
        financeKeys.creditCards.all(),
        financeKeys.creditCardsOverview.all(),
        financeKeys.categories.all(),
      ]);
    }
  }, [isFocused]);

  // Select the account / category that was just created from the inline hint.
  useEffect(() => {
    if (!pendingCreate || !uiModel || !state) {
      return;
    }
    const current =
      pendingCreate === "account"
        ? (accounts.data ?? []).filter((item) => item.ownerId === state.ownerId)
        : uiModel.categoriesFor(state.ownerId, state.type);
    const id = pickNewRecordId(knownIds.current, current);

    if (id) {
      setEdited(
        pendingCreate === "account"
          ? { ...state, accountId: id }
          : { ...state, categoryId: id },
      );
      setPendingCreate(undefined);
    }
  }, [accounts.data, categories.data]);

  const errors = submitted && state ? validate(state) : {};
  const cardHints = cardHintsOf(
    state,
    uiModel,
    overview.data,
    existing,
    !!state?.repeatOn || isRecurring,
  );
  const mutationError = mutations.find((mutation) => mutation.error)?.error;
  // Deleting paid occurrences needs a second, explicit confirmation (spec 034 FR 31).
  const paidConflict =
    (deleteRecurrenceMutation.error ??
      deleteOccurrenceMutation.error) instanceof RecurrenceHasPaidOccurrences
      ? (deleteRecurrenceMutation.error ?? deleteOccurrenceMutation.error)
      : undefined;
  const formErrorKey = paidConflict
    ? undefined
    : getFinancialErrorMessageKey(mutationError);
  const locks = recurrenceLocks(scope);

  function update(next: TransactionFormState) {
    setEdited(next);
  }

  // Spec 095 FR 16: what the invoice rules need beyond the form (the card's closing day and, on edit, the stored row).
  function invoiceContextOf(
    form: TransactionFormState,
  ): InvoiceContext | undefined {
    const card =
      form.payWith === "CARD" ? uiModel?.card(form.creditCardId) : undefined;

    if (!card) {
      return undefined;
    }

    return isEditing && existing?.creditCardId
      ? {
          closingDay: card.closingDay,
          storedCardId: existing.creditCardId,
          storedDate: calendarDayOf(normalizeDate(new Date(existing.date))),
          storedMonth: existing.invoiceMonth,
        }
      : { closingDay: card.closingDay };
  }

  // Spec 129 FR 11: what the dictionary learns from a created transaction (`amount` in cents of ONE row).
  function savedInputOf(
    form: TransactionFormState,
    amount: number,
  ): SavedTransactionInput | undefined {
    const category = categories.data?.find(
      (item) => item.id === form.categoryId,
    );

    if (!category) {
      return undefined;
    }

    const isCard = form.payWith === "CARD";
    const account = isCard
      ? undefined
      : accounts.data?.find((item) => item.id === form.accountId);
    const card = isCard
      ? cards.data?.find((item) => item.id === form.creditCardId)
      : undefined;
    const used = (tags.data ?? []).filter(
      (tag) =>
        tag.scopeOwnerIds.includes(form.ownerId) &&
        form.tags.some((name) => name.toLowerCase() === tag.name.toLowerCase()),
    );

    return {
      accountId: account?.id,
      amount,
      categoryId: category.id,
      creditCardId: card?.id,
      currency: account?.currency ?? card?.currency ?? DEFAULT_CURRENCY,
      description: form.description,
      lookups: buildSavedLookups({ account, card, category, tags: used }),
      ownerId: form.ownerId,
      tagIds: used.map((tag) => tag.id),
      type: form.type as "EXPENSE" | "INCOME",
    };
  }

  function onSave() {
    saveIntent.current = "close";
    submit();
  }

  function onSaveAndNew() {
    if (isEditing || isProjected || !!inboxItemId) {
      return;
    }
    saveIntent.current = "next";
    if (!submit()) {
      saveIntent.current = "close";
    }
  }

  // Returns false when nothing was sent (invalid form).
  function submit() {
    setSubmitted(true);
    if (
      !state ||
      !uiModel ||
      cardHints.isInvoicePaid ||
      Object.keys(validate(state)).length ||
      // Spec 145 rule 10: a filled local-currency block needs a valid rate.
      (tripField.local.isFilled && !tripField.local.payload)
    ) {
      return false;
    }
    const owner = uiModel.owner(state.ownerId);
    const categoryName = uiModel.categoryName(state.categoryId);

    if (isRecurring && initial && existing) {
      saveRecurring(state, initial, existing);
    } else if (isEditing) {
      sendEdit(state, owner, categoryName);
    } else if (inboxItemId) {
      // Spec 165 FR 6: recording an inbox item is blocking and always a plain create with `inboxItemId`.
      sendCreate(state, owner, categoryName);
    } else if (state.payWith === "CARD" && state.installmentsOn) {
      createPlanMutation.mutate({
        ...toCreateInstallmentParams(state, owner, invoiceContextOf(state)),
        tripBookingId: lockedBookingId,
        tripId: tripField.tripId,
      });
    } else if (state.repeatOn) {
      createRecurrenceMutation.mutate({
        ...toCreateRecurrenceParams(state, owner),
        tripBookingId: lockedBookingId,
        tripId: tripField.tripId,
      });
    } else {
      sendCreate(state, owner, categoryName);
    }

    return true;
  }

  // Spec 061 FR 4: the row as the form describes it, for the list to show while the request runs.
  function pendingRowOf(
    id: string,
    form: TransactionFormState,
    owner: OwnerDTO,
    categoryName: string,
  ) {
    const card =
      form.payWith === "CARD" ? uiModel?.card(form.creditCardId) : undefined;
    return buildPendingRow({
      accountName: accounts.data?.find((item) => item.id === form.accountId)
        ?.name,
      categoryName,
      id,
      invoiceMonth: card
        ? effectiveInvoiceMonth(form, card.closingDay)
        : undefined,
      owner,
      state: form,
    });
  }

  // After an optimistic save: leave the modal, or clear it for the next entry (spec 039), with no wait.
  function finishOptimisticSave(form: TransactionFormState) {
    if (saveIntent.current === "next") {
      const next = resetForNext(form);

      saveIntent.current = "close";
      setEdited(next);
      setBaseline(next);
      setSubmitted(false);
      setSaved(true);
      amountInputRef.current?.focus();
      tags.refetch();

      return;
    }
    closeModal();
  }

  // Spec 061 FR 1: a single create closes the modal at once; the request runs from the pending-changes runner.
  function sendCreate(
    form: TransactionFormState,
    owner: OwnerDTO,
    categoryName: string,
  ) {
    const createParams = {
      ...toCreateParams(form, owner, categoryName, invoiceContextOf(form)),
      // Spec 145: the local-currency entry rides with the trip (the API recomputes the BRL value from it).
      local: tripField.local.payload,
      tripBookingId: lockedBookingId,
      tripId: tripField.tripId,
    };
    // Spec 165 FR 6: recording an inbox item is blocking: wait for the answer with the form open (the 409 and other
    // errors show there) and close on success only. No optimistic row, no "Try again" toast.
    if (inboxItemId) {
      createMutation.mutate({ ...createParams, inboxItemId });

      return;
    }
    const resend = saveIntent.current === "next";

    function run() {
      const id = newPendingId();

      runPendingChange(
        {
          description: form.description.trim(),
          id,
          kind: "create",
          row: pendingRowOf(id, form, owner, categoryName),
        },
        async () => {
          const created =
            await useCases.createFinancialTransactionUseCase.execute(
              createParams,
            );
          const learned = savedInputOf(form, form.amountCents);

          if (learned) {
            void recordSavedTransaction(learned);
          }

          return created;
        },
        // Save and create another: the form in front is a new entry, so "Try again" resends (open question 1).
        resend
          ? run
          : () => {
              setRetryDraft(form);
              openTransactionModal({ retry: "1", ...tripParamsOf() });
            },
      );
    }

    run();
    finishOptimisticSave(form);
  }

  function sendEdit(
    form: TransactionFormState,
    owner: OwnerDTO,
    categoryName: string,
  ) {
    const id = params.id!;

    runPendingChange(
      {
        description: form.description.trim(),
        id: newPendingId(),
        kind: "edit",
        previous: existing,
        row: pendingRowOf(id, form, owner, categoryName),
      },
      async () =>
        useCases.updateFinancialTransactionUseCase.execute(
          toUpdateParams(id, form, owner, categoryName, invoiceContextOf(form)),
        ),
      () => {
        setRetryDraft(form);
        openTransactionModal({ id, retry: "1" });
      },
    );
    finishOptimisticSave(form);
  }

  // Spec 061 FR 6: a delete keeps the row in the list as "Deleting" and closes the modal at once.
  function sendDelete(
    execute: () => Promise<unknown>,
    scopeOfDelete?: RecurrenceScope,
  ) {
    if (!existing) {
      return;
    }
    const id = existing.id;

    runPendingChange(
      {
        description: existing.description,
        kind: "delete",
        previous: existing,
        target: buildDeleteTarget(existing, scopeOfDelete),
      },
      async () => {
        await execute();
      },
      // The retry goes through the form, whose delete asks again (and confirms paid occurrences).
      () => openTransactionModal({ id, retry: "1" }),
    );
    closeModal();
  }

  // Spec 034 FR 19-23: the scope decides which endpoint takes the change.
  function saveRecurring(
    current: TransactionFormState,
    stored: TransactionFormState,
    row: TransactionDTO,
  ) {
    const request = buildRecurringSave(scope, current, stored, {
      isCard: !!row.creditCardId,
      isProjected,
      occurrenceNumber: row.occurrenceNumber!,
      recurrenceId: row.recurrenceId!,
      transactionId: isProjected ? undefined : row.id,
    });

    switch (request.kind) {
      case "materialize":
        materializeMutation.mutate(request.params);
        break;
      case "none":
        closeModal();
        break;
      case "split":
        splitRecurrenceMutation.mutate(request.params);
        break;
      case "update-series":
        updateRecurrenceMutation.mutate(request.params);
        break;
      case "update-transaction":
        updateMutation.mutate(request.params);
        break;
    }
  }

  function onScopeChange(value: string) {
    setScope(value as RecurrenceScope);
    setEdited(undefined);
  }

  // Delete of a recurring occurrence: "All" asks first; paid occurrences ask again (FR 31).
  function onRecurrenceDelete(confirmPaid = false) {
    if (!existing?.recurrenceId) {
      return;
    }

    setPaidDeleteDismissed(false);
    setAllDeleteOpen(false);
    setDeleteDialogOpen(false);

    // Recurring deletes stay blocking (not optimistic): the API answer can ask the user to confirm the paid
    // occurrences (spec 034 FR 31), and that question has to show on the first try, with the form still open.
    if (deleteScope === "ALL") {
      deleteRecurrenceMutation.mutate({
        confirmPaid,
        id: existing.recurrenceId,
      });

      return;
    }

    deleteOccurrenceMutation.mutate({
      confirmPaid,
      occurrenceNumber: existing.occurrenceNumber!,
      recurrenceId: existing.recurrenceId,
      scope: deleteScope,
    });
  }

  function onRecurrenceDeletePress() {
    if (deleteScope === "ALL") {
      setDeleteDialogOpen(false);
      setAllDeleteOpen(true);

      return;
    }

    onRecurrenceDelete();
  }

  function onClose() {
    // Spec 061 FR 2: the modal cannot be closed while a blocking request runs.
    if (isBlocking) {
      return;
    }
    if (isDirty) {
      setDiscardDialogOpen(true);
      return;
    }
    closeModal();
  }

  function onDeleteConfirm() {
    const request = { id: params.id!, ownerId: state!.ownerId };

    setDeleteDialogOpen(false);
    if (params.retry) {
      deleteMutation.mutate(request);

      return;
    }
    sendDelete(async () =>
      useCases.deleteFinancialTransactionUseCase.execute(request),
    );
  }

  function onCreateAccountPress() {
    knownIds.current = uiModel!.accountIds(state!.ownerId);
    setPendingCreate("account");
    openModal("add_new_account", { ownerId: state!.ownerId });
  }

  function onCreateCategoryPress(name?: string) {
    knownIds.current = uiModel!.categoryIds(state!.ownerId, state!.type);
    setPendingCreate("category");
    openModal("add_new_category", {
      name,
      ownerId: state!.ownerId,
      type: state!.type,
    });
  }

  const isInboxRecord = !!inboxItemId;
  const installments = installmentsOf(
    state,
    cardHints,
    isEditing || isInboxRecord,
    errors.installments,
  );
  const ownerId = state?.ownerId ?? "";
  const type = state?.type ?? TransactionType.EXPENSE;
  const categoryNodes = uiModel
    ? toTreeNodes(uiModel.categoriesFor(ownerId, type, state?.categoryId))
    : [];
  const mostUsedCategoryIds = uiModel
    ? chipCategories(
        (mostUsed.data ?? []).filter(
          (category) => category.status !== "ARCHIVED",
        ),
        state?.categoryId,
        uiModel.categoriesFor(ownerId, type, state?.categoryId),
      ).map((category) => category.id)
    : [];

  let saveLabelKey: TranslationKeys = "financial.common.saveChanges";
  if (!isEditing) {
    saveLabelKey =
      type === TransactionType.EXPENSE
        ? "financial.transactions.form.saveExpense"
        : "financial.transactions.form.saveIncome";
  }
  if (isInboxRecord) {
    saveLabelKey = "financial.inbox.record";
  }

  const isSaving =
    createMutation.isFetching ||
    createPlanMutation.isFetching ||
    updateMutation.isFetching ||
    createRecurrenceMutation.isFetching ||
    updateRecurrenceMutation.isFetching ||
    splitRecurrenceMutation.isFetching ||
    materializeMutation.isFetching;

  // Spec 061 FR 2: installment plans, recurrences and edits of their rows keep the modal open while they run.
  const isBlocking =
    isSaving || mutations.some((mutation) => mutation.isFetching);

  // The amount is in the currency of the chosen account or card (spec 040); it is never typed.
  const currency =
    (state?.payWith === "CARD"
      ? cards.data?.find((card) => card.id === state.creditCardId)?.currency
      : accounts.data?.find((account) => account.id === state?.accountId)
          ?.currency) ?? DEFAULT_CURRENCY;

  // Spec 145: the trip of a new row (locked by the trip it was opened from, or filled by the travel mode) and the
  // local-currency block of a trip expense on a BRL source.
  const tripField = useTripFieldViewModel({
    dateIso: calendarDayOf(state?.date ?? normalizeDate(new Date())),
    isEditing,
    isSingleRow: !state?.installmentsOn && !state?.repeatOn,
    lockedTrip: lockedTripId
      ? {
          currency: params.tripCurrency,
          id: lockedTripId,
          name: lockedTripName,
        }
      : undefined,
    sourceCurrency: currency,
  });

  // The trip the form carries (locked or filled by the travel mode) travels to the forms it opens (split, retry).
  function tripParamsOf(): Record<string, string> {
    const out: Record<string, string> = {};

    if (tripField.tripId) {
      out.tripId = tripField.tripId;
    }
    if (tripField.tripName) {
      out.tripName = tripField.tripName;
    }
    if (tripField.tripId && tripField.tripCurrency) {
      out.tripCurrency = tripField.tripCurrency;
    }

    return out;
  }

  // The BRL value follows amount × rate while the local-currency block is filled (it is read only then).
  useEffect(() => {
    const calculated = tripField.local.valueCents;

    if (calculated !== undefined && state && state.amountCents !== calculated) {
      update({ ...state, amountCents: calculated });
    }
  }, [tripField.local.valueCents]);

  // Spec 129 FR 16: the second line is the account or card, the owner when it is not the personal one, and the amount
  // when picking will fill it.
  const personalId = personalOwnerId(allOwners ?? []);
  const descriptionRows = descriptionSuggestions.map((item) => {
    const { entry } = item;
    const source = sourceOf(dictionary, entry);
    const ownerName =
      entry.ownerId === personalId
        ? undefined
        : allOwners?.find((owner) => owner.id === entry.ownerId)?.name;
    const filledAmount =
      entry.fixedAmount !== undefined && (state?.amountCents ?? 0) === 0
        ? formatAmount(
            entry.fixedAmount,
            localeTag,
            entry.currency as CurrencyCode,
          )
        : undefined;

    return {
      ...item,
      subtitle:
        [source?.name, ownerName, filledAmount]
          .filter((part): part is string => !!part)
          .join(" · ") || undefined,
    };
  });
  // Spec 129 FR 18: the amount filled by a suggestion, while it is unchanged.
  const amountFixedHint =
    state?.fixedAmountHint !== undefined &&
    state.amountCents === state.fixedAmountHint;

  // Tags usable in the chosen owner, most used first (the order the API gives for one owner).
  const tagSuggestions = suggestTags(tags.data ?? [], state?.ownerId);

  // Spec 187 FR 8, decision 9: a linked row shows a read-only "Routine" line in its edit form (the link is made from the routine
  // only: no field is sent when saving). Hidden when the routine is not in the lookups (the viewer cannot read it).
  const routineLine =
    isEditing && existing?.routine && existing.routineId
      ? {
          date: existing.date,
          routineId: existing.routineId,
          routineName: existing.routine.name,
          taskName: existing.routineTask?.name,
        }
      : undefined;

  // Spec 188 FR 14-15: a series a routine task drives: only "Only this one" edits; the rest goes through the task. The open
  // occurrence (the projected one) cannot be deleted here, only skipped in the routine.
  const managedError =
    mutationError instanceof SeriesManagedByRoutine ? mutationError : undefined;
  const managedRoutineId = existing?.routineManaged
    ? existing.routineId
    : managedError?.routineId;
  const managedTaskId = existing?.routineManaged
    ? existing.routineTaskId
    : managedError?.taskId;
  const isManaged = !!managedRoutineId && !!managedTaskId;
  const managedRoutine = useRoutineQuery(
    isManaged && !existing?.routine ? managedRoutineId : undefined,
  ).data?.item;
  const managed = isManaged
    ? {
        isOpenOccurrence: isProjected,
        onEditInRoutine: () =>
          openModal("routines_task_form", {
            id: managedTaskId,
            routineId: managedRoutineId,
          }),
        onSkipInRoutine: () => {
          closeModal();
          router.push(
            `/routines/today?date=${existing?.date.slice(0, 10)}&task=${managedTaskId}` as never,
          );
        },
        routineName: existing?.routine?.name ?? managedRoutine?.name ?? "",
      }
    : undefined;

  return {
    accountError: errors.accountId,
    accountOptions: withWalletsFirst(
      uiModel?.accountOptions(ownerId, state?.accountId) ?? [],
      tripField.walletAccountIds,
    ),
    amountCents: state?.amountCents ?? 0,
    amountError: errors.amount,
    amountFixedHint,
    amountInputRef,
    bookingTitle: lockedBookingId ? params.bookingTitle : undefined,
    canRefund,
    canSaveAndNew: !isEditing && !isProjected && !isInboxRecord,
    cardError: errors.creditCardId,
    cardOptions: uiModel?.cardOptions(ownerId, state?.creditCardId) ?? [],
    categoryError: errors.categoryId,
    categoryNodes,
    currency,
    date: state?.date ?? normalizeDate(new Date()),
    dateError: errors.date,
    dateLabelKey: (isEditing && state?.payWith !== "CARD" && state?.paid
      ? "financial.transactions.form.paymentDate"
      : "financial.transactions.form.date") as TranslationKeys,
    description: state?.description ?? "",
    descriptionError: errors.description,
    descriptionSuggestions: descriptionRows,
    financingPanel:
      isInboxRecord && params.financingId
        ? {
            amountCents: state?.amountCents ?? 0,
            financingId: params.financingId,
          }
        : undefined,
    formErrorKey,
    hasCards:
      (cards.data ?? []).some((card) => card.status === "ACTIVE") ||
      state?.payWith === "CARD",
    hasNoAccounts: uiModel ? !uiModel.hasAccounts(ownerId) : false,
    hasNoCards: uiModel ? !uiModel.hasCards(ownerId) : false,
    hasNoCategories: uiModel ? !uiModel.hasCategories(ownerId, type) : false,
    inboxBanner: isInboxRecord ? inboxBannerOf(params.inboxSource) : undefined,
    installments,
    invoiceField: cardHints.invoiceField,
    invoiceHint: cardHints.invoiceHint,
    invoiceMonthLabelDate: cardHints.monthDate,
    // Spec 145 rule 19: the value of an estimated row changes only by confirming the real amount.
    isAmountEstimated: isEditing && !!existing?.estimated,
    isBlocking,
    isDeleteDialogOpen,
    isDeleting:
      deleteMutation.isFetching ||
      deleteOccurrenceMutation.isFetching ||
      deleteRecurrenceMutation.isFetching,
    isDiscardDialogOpen,
    isEditing,
    isInvoicePaid: cardHints.isInvoicePaid,
    isLoading:
      (!state && !isNotFound) || isInstallment || !!splitId || !!earlyPayment,
    isNotFound,
    isSaved,
    isSaveDisabled: cardHints.isInvoicePaid,
    isSaving,
    isSavingNext: isSaving && saveIntent.current === "next",
    managed,
    mostUsedCategoryIds,
    notes: state?.notes ?? "",
    onAccountChange: (id: string) => {
      if (state) {
        update({ ...state, accountId: id });
      }
    },
    onAmountChange: (cents: number) => {
      if (state) {
        update({ ...state, amountCents: cents });
      }
    },
    onCardChange: (id: string) => {
      if (state) {
        update(changeCard(state, id));
      }
    },
    onCategorySelect: (id?: string) => {
      if (state) {
        update({ ...state, categoryId: id });
      }
    },
    onClose,
    onCreateAccountPress,
    onCreateCategoryPress,
    onDateChange: (date: Date) => {
      if (state) {
        update(changeDate(state, date, isEditing));
      }
    },
    onDeleteCancel: () => setDeleteDialogOpen(false),
    onDeleteConfirm,
    onDeletePress: () => setDeleteDialogOpen(true),
    onDescriptionChange: (text: string) => {
      if (state) {
        update({ ...state, description: text });
      }
    },
    onDescriptionSelect: (id: string) => {
      const picked = descriptionSuggestions.find((item) => item.id === id);

      if (state && picked) {
        update(
          applySuggestion(state, picked.entry, {
            accounts: accounts.data ?? [],
            cards: cards.data ?? [],
            categories: categories.data ?? [],
            tagNames: dictionary?.lookups.tags ?? {},
          }),
        );
        amountInputRef.current?.focus();
      }
    },
    onDiscardCancel: () => setDiscardDialogOpen(false),
    onDiscardConfirm: () => closeModal(),
    onInstallmentsCountChange: (text: string) => {
      if (state) {
        update({
          ...state,
          installmentsCount: Number(text.replace(/\D/g, "")) || 0,
        });
      }
    },
    onInstallmentsToggle: (on: boolean) => {
      if (state) {
        update(changeInstallmentsOn(state, on));
      }
    },
    onInvoiceChange: (month: string) => {
      if (state && cardHints.invoiceField) {
        // The computed invoice is "follow the date", not a manual choice.
        update(
          changeInvoiceMonth(
            state,
            month === cardHints.invoiceField.computedMonth ? undefined : month,
          ),
        );
      }
    },
    onInvoiceReset: () => {
      if (state) {
        update(changeInvoiceMonth(state, undefined));
      }
    },
    onNotesChange: (text: string) => {
      if (state) {
        update({ ...state, notes: text });
      }
    },
    onOwnerChange: (id: string) => {
      if (state) {
        update(
          changeOwner(
            state,
            id,
            categories.data ?? [],
            accounts.data ?? [],
            cards.data ?? [],
          ),
        );
      }
    },
    onPaidChange: (paid: boolean) => {
      if (state) {
        update(changePaid(state, paid, isEditing));
      }
    },
    onPayWithChange: (value: string) => {
      if (state) {
        update(
          changePayWith(
            state,
            value === "CARD" ? "CARD" : "ACCOUNT",
            categories.data ?? [],
            cards.data ?? [],
          ),
        );
      }
    },
    onProjectedToggle: (on: boolean) => {
      if (state) {
        update(changeProjected(state, on));
      }
    },
    onRecurrenceDeleteCancel: () => {
      setAllDeleteOpen(false);
      setPaidDeleteDismissed(true);
    },
    onRecurrenceDeleteConfirm: () => onRecurrenceDelete(),
    onRecurrenceDeletePaidConfirm: () => onRecurrenceDelete(true),
    onRecurrenceDeletePress,
    onRecurrenceDeleteScopeChange: (value: string) =>
      setDeleteScope(value as RecurrenceScope),
    onRefundPress: () => {
      if (existing?.creditCardId) {
        replaceModal("card_refund", {
          creditCardId: existing.creditCardId,
          refundedTransactionId: existing.id,
        });
      }
    },
    onRepeatEndChange: (date?: Date) => {
      if (state) {
        update({ ...state, repeatEnd: date ? normalizeDate(date) : undefined });
      }
    },
    onRepeatFrequencyChange: (frequency: RecurrenceFrequency) => {
      if (state) {
        update({ ...state, repeatFrequency: frequency });
      }
    },
    onRepeatToggle: (on: boolean) => {
      if (state) {
        update(changeRepeatOn(state, on));
      }
    },
    onSave,
    onSaveAndNew,
    onSavedHide: () => setSaved(false),
    onScopeChange,
    // Spec 119: "Dividir": a saved transaction becomes the first part of a new split; a new one starts a blank split.
    onSplit: () =>
      replaceModal(
        "add_new_transaction",
        params.id ? { fromId: params.id } : { split: "1", ...tripParamsOf() },
      ),
    onTagsChange: (next: string[]) => {
      if (state) {
        setEdited({ ...state, tags: next });
      }
    },
    onTypeChange: (next: TransactionType) => {
      if (state) {
        update(changeType(state, next, categories.data ?? []));
      }
    },
    overLimitCents: cardHints.overLimitCents,
    ownerChoices: uiModel?.ownerChoices ?? [],
    ownerId,
    paid: state?.paid ?? true,
    paidConflict:
      paidConflict && !isPaidDeleteDismissed
        ? (paidConflict as RecurrenceHasPaidOccurrences)
        : undefined,
    // Create + future date + off: tell why the switch starts off. Edit: the date is the payment day once paid.
    paidHelpKey: (isEditing
      ? "financial.transactions.form.paidHelpEdit"
      : "financial.transactions.form.paidHelpCreate") as TranslationKeys,
    paidHintKey:
      !isEditing &&
      state &&
      !state.paid &&
      state.date > normalizeDate(new Date())
        ? ("financial.transactions.form.paidHintFuture" as TranslationKeys)
        : undefined,
    paidLabelKey: (type === TransactionType.EXPENSE
      ? "financial.transactions.form.paid"
      : "financial.transactions.form.received") as TranslationKeys,
    payWith: state?.payWith ?? "ACCOUNT",
    // Spec 096 FR 15: only a card expense that is being created can be projected.
    projected: {
      on: !!state?.projected,
      visible:
        !!state &&
        state.payWith === "CARD" &&
        state.type === TransactionType.EXPENSE &&
        !isEditing &&
        !isInboxRecord,
    },
    recurrence: {
      // Create: the "Repeat" switch. Edit: the series of the occurrence, with the scope selector (FR 17, 19).
      deleteScope,
      endError: errors.repeatEnd,
      endHelperKey: isRecurring
        ? lockedHelperKey(locks.endDate, "endDate")
        : undefined,
      frequencyHelperKey: isRecurring
        ? lockedHelperKey(locks.frequency, "frequency")
        : undefined,
      // Edit: the rule the series had when the form opened (the "2 months -> 3 months" summary).
      initialFrequency: isRecurring ? initial?.repeatFrequency : undefined,
      isAllDeleteOpen,
      isEndLocked: isRecurring && locks.endDate,
      isFrequencyLocked: isRecurring && locks.frequency,
      isRecurring,
      isRepeatToggleVisible: !isEditing && !isInboxRecord,
      scope,
    },
    repeatEnd: state?.repeatEnd,
    repeatFrequency: state?.repeatFrequency ?? { interval: 1, unit: "MONTH" },
    repeatOn: state?.repeatOn ?? false,
    routineLine,
    saveLabelKey,
    scopeLocks: isRecurring
      ? {
          account: locks.account,
          accountHelperKey: lockedHelperKey(locks.account, "account"),
          date: locks.date,
          dateHelperKey: lockedHelperKey(locks.date, "date"),
          paid: locks.paid,
        }
      : undefined,
    selectedAccountId: state?.accountId,
    selectedCardId: state?.creditCardId,
    selectedCategoryId: state?.categoryId,
    // Card purchases follow their invoice: no switch (spec 033 FR 19).
    // System rows never have notes (spec 059 FR 8); they are not edited in this form anyway.
    showNotes: !existing?.systemKey,
    showPaid: state?.payWith !== "CARD",
    tags: state?.tags ?? [],
    tagSuggestions,
    titleKey: (isEditing
      ? "financial.transactions.form.editTitle"
      : "financial.transactions.form.newTitle") as TranslationKeys,
    tripField,
    tripName: tripField.tripName,
    type,
    typeOptions: uiModel?.typeOptions ?? [],
    typeTone: (type === TransactionType.EXPENSE ? "expense" : "income") as
      | "expense"
      | "income",
  };
}

export default useNewTransactionViewModel;

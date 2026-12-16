import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import AccountDTO from "@application/dto/financial/AccountDTO";
import CategoryDTO from "@application/dto/financial/CategoryDTO";
import OwnerDTO from "@application/dto/user/OwnerDTO";
import { financeKeys } from "@application/queryKeys/financeKeys";
import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { TripRefused } from "@domain/entities/errors";
import { CategoryType } from "@domain/entities/financial/CategoryEntity";
import {
  CurrencyView,
  WalletCandidate,
} from "@domain/entities/travel/TripCurrencyEntities";
import { Trip } from "@domain/entities/travel/TripEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import useOwnerScopedQuery from "@presentation/hooks/useOwnerScopedQuery";
import { useTranslation, useTranslationLocale } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import invalidateFinanceData from "@screens/Financial/hooks/invalidateFinanceData";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import {
  factorOf,
  parseRate,
  previewPurchase,
} from "@screens/Travel/models/currencyModel";
import { localToday } from "@screens/Travel/models/tripDates";
import { toIsoDay } from "@screens/Travel/models/tripForm";

export type Mode =
  | "buy"
  | "count"
  | "exchange"
  | "plan"
  | "wallet"
  | "walletMark";

export default useTripCurrencyViewModel;

export type TripCurrencyVM = ReturnType<typeof useTripCurrencyViewModel>;

interface AccountsData {
  accounts: AccountDTO[];
  owners: OwnerDTO[];
}

// Spec 162 section 8: one modal for the five currency forms (buy and exchange back are two columns on web and tablet,
// a sheet on the phone; the plan, the wallet and the cash count are compact). The preview of a purchase is computed
// here with the numbers of the last read; the server recomputes.
function useTripCurrencyViewModel() {
  const params = useLocalSearchParams<{
    accountId?: string;
    id: string;
    mode?: Mode;
    ownerId?: string;
  }>();
  const mode: Mode = params.mode ?? "buy";
  const { id } = params;
  const { closeModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const { t } = useTranslation();
  const today = localToday();
  const [attempted, setAttempted] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [fromAccountId, setFromAccountId] = useState("");
  const [walletAccountId, setWalletAccountId] = useState(
    params.accountId ?? "",
  );
  const [toAccountId, setToAccountId] = useState("");
  const [paid, setPaid] = useState(0);
  const [received, setReceived] = useState(0);
  const [fee, setFee] = useState(0);
  const [date, setDate] = useState(today);
  const [target, setTarget] = useState<number>();
  const [alertText, setAlertText] = useState<string>();
  const [name, setName] = useState("");
  const [owner, setOwner] = useState<"FAMILY" | "USER">("USER");
  const [counted, setCounted] = useState<number>();
  const [categoryId, setCategoryId] = useState("");
  const [openingText, setOpeningText] = useState("");

  const tripQuery = useQuery<Trip>({
    cacheKey: travelKeys.trip(id),
    fetch: async () => useCases.getTripUseCase.execute({ id, today }),
  });
  const viewQuery = useQuery<CurrencyView>({
    cacheKey: travelKeys.currency(id, today),
    fetch: async () => useCases.getCurrencyUseCase.execute({ id, today }),
  });
  const candidatesQuery = useQuery<WalletCandidate[]>({
    cacheKey: travelKeys.currencyCandidates(id),
    enabled: mode === "walletMark",
    fetch: async () =>
      useCases.getWalletCandidatesUseCase.execute({ id, today }),
  });
  const accountsQuery = useOwnerScopedQuery<AccountsData>({
    cacheKey: financeKeys.accounts.raw("travel-currency"),
    fetch: async (owners) => ({
      accounts: await useCases.getFinancialAccountsUseCase.execute(
        owners.map((item) => item.id),
      ),
      owners,
    }),
  });
  const categoriesQuery = useQuery<CategoryDTO[]>({
    cacheKey: travelKeys.budgetCategories(params.ownerId ?? ""),
    enabled: mode === "count" && !!params.ownerId,
    fetch: async () =>
      useCases.getFinancialCategoriesUseCase.execute([
        params.ownerId as string,
      ]),
  });
  const buy = useMutation({
    cacheKey: [useCases.registerPurchaseUseCase.uniqueName],
    fetch: useCases.registerPurchaseUseCase.execute,
  });
  const exchange = useMutation({
    cacheKey: [useCases.exchangeBackUseCase.uniqueName],
    fetch: useCases.exchangeBackUseCase.execute,
  });
  const savePlan = useMutation({
    cacheKey: [useCases.saveCurrencyPlanUseCase.uniqueName],
    fetch: useCases.saveCurrencyPlanUseCase.execute,
  });
  const removePlan = useMutation({
    cacheKey: [useCases.deleteCurrencyPlanUseCase.uniqueName],
    fetch: useCases.deleteCurrencyPlanUseCase.execute,
  });
  const createWallet = useMutation({
    cacheKey: [useCases.createWalletUseCase.uniqueName],
    fetch: useCases.createWalletUseCase.execute,
  });
  const markWallet = useMutation({
    cacheKey: [useCases.markWalletUseCase.uniqueName],
    fetch: useCases.markWalletUseCase.execute,
  });
  const count = useMutation({
    cacheKey: [useCases.countCashUseCase.uniqueName],
    fetch: useCases.countCashUseCase.execute,
  });
  const mutations = [
    buy,
    exchange,
    savePlan,
    removePlan,
    createWallet,
    markWallet,
    count,
  ];
  const trip = tripQuery.data;
  const view = viewQuery.data;
  const currency = trip?.currency ?? view?.currency ?? "";
  const factor = factorOf(currency);
  const wallets = view?.wallets ?? [];

  useEffect(
    () => {
      if (mutations.some((mutation) => mutation.status === "success")) {
        void invalidateTravel();
        void invalidateFinanceData();
        closeModal();
      }
    },
    mutations.map((mutation) => mutation.status),
  );

  // Defaults: the first wallet and the first BRL account of the user.
  const brlAccounts = useMemo(() => {
    const archivedOwners = new Set(
      (accountsQuery.data?.owners ?? [])
        .filter((item) => item.archived)
        .map((item) => item.id),
    );

    return (accountsQuery.data?.accounts ?? [])
      .filter(
        (account) =>
          account.status === "ACTIVE" &&
          account.currency === "BRL" &&
          !archivedOwners.has(account.ownerId),
      )
      .sort(
        (a, b) =>
          Number(b.isFavorite) - Number(a.isFavorite) ||
          a.name.localeCompare(b.name),
      );
  }, [accountsQuery.data]);
  const fromId = fromAccountId || brlAccounts[0]?.id || "";
  const walletId = walletAccountId || wallets[0]?.accountId || "";
  const toId = toAccountId || brlAccounts[0]?.id || "";
  const wallet = wallets.find((item) => item.accountId === walletId);
  const categories = (categoriesQuery.data ?? []).filter(
    (item) => item.type === CategoryType.EXPENSE && item.status !== "ARCHIVED",
  );
  const alertRate = alertText ?? view?.plan?.alertRate ?? "";
  const planTarget = target ?? view?.plan?.target ?? 0;
  const pending = mutations.some((mutation) => mutation.status === "pending");
  const failure = mutations.map((mutation) => mutation.error).find(Boolean);
  let failureKey: TranslationKeys | undefined;

  if (failure) {
    failureKey =
      failure instanceof TripRefused
        ? (`travel.currency.errors.${failure.tripCode}` as TranslationKeys)
        : "travel.currency.errors.generic";
  }

  const preview = view
    ? previewPurchase(
        view,
        { fee, paid, received, walletAccountId: walletId },
        view.plan?.monthsLeft ?? 1,
      )
    : undefined;
  const balance = wallet?.balance ?? 0;
  const difference = counted === undefined ? 0 : balance - counted;
  const problem = problemOf();

  function problemOf(): TranslationKeys | undefined {
    if (mode === "buy") {
      return paid <= 0 || received <= 0 || !fromId || !walletId
        ? "travel.currency.errors.generic"
        : undefined;
    }
    if (mode === "exchange") {
      return paid <= 0 || received <= 0 || !walletId || !toId
        ? "travel.currency.errors.generic"
        : undefined;
    }
    if (mode === "count") {
      if (counted !== undefined && counted > balance) {
        return "travel.currency.errors.COUNT_ABOVE_BALANCE";
      }

      return counted === undefined || !categoryId || difference <= 0
        ? "travel.currency.errors.generic"
        : undefined;
    }
    if (mode === "plan") {
      return planTarget <= 0 || (alertRate && !parseRate(alertRate))
        ? "travel.currency.errors.generic"
        : undefined;
    }
    if (mode === "wallet") {
      return name.trim() ? undefined : "travel.currency.errors.generic";
    }

    return undefined;
  }

  function onSave() {
    setAttempted(true);
    if (problem && mode !== "walletMark") {
      return;
    }

    const day = date;

    if (mode === "buy") {
      buy.mutate({
        date: day,
        description: t("travel.currency.buy.description", {
          trip: trip?.name ?? "",
        }),
        fee: fee > 0 ? fee : null,
        fromAccountId: fromId,
        id,
        paid,
        received,
        today,
        walletAccountId: walletId,
      });
    } else if (mode === "exchange") {
      exchange.mutate({
        amountOut: paid,
        date: day,
        description: t("travel.currency.buy.description", {
          trip: trip?.name ?? "",
        }),
        fee: fee > 0 ? fee : null,
        id,
        received,
        toAccountId: toId,
        today,
        walletAccountId: walletId,
      });
    } else if (mode === "plan") {
      savePlan.mutate({
        alertRate: alertRate ? parseRate(alertRate) : null,
        id,
        target: planTarget,
        today,
      });
    } else if (mode === "wallet") {
      createWallet.mutate({ id, name: name.trim(), owner, today });
    } else if (mode === "count") {
      count.mutate({
        accountId: walletId,
        categoryId,
        counted: counted ?? 0,
        description: t("travel.currency.count.description"),
        id,
        today,
      });
    }
  }

  return {
    alertRate,
    attempted,
    balance,
    brlAccounts,
    candidates: candidatesQuery.data ?? [],
    categories,
    categoryId,
    confirmingDelete,
    counted: counted ?? balance,
    currency,
    date,
    difference,
    errorKey: attempted ? problem : undefined,
    factor,
    failureKey,
    fee,
    fromId,
    hasPlan: !!view?.plan,
    isFamilyTrip: trip?.owner.type === "FAMILY",
    isLoading: !view || !trip,
    isSaving: pending,
    languageTag: getLocale().languageTag,
    mode,
    name,
    onAlertChange: setAlertText,
    onCategoryChange: setCategoryId,
    onClose: closeModal,
    onCountedChange: setCounted,
    onDateChange: (value?: Date) => value && setDate(toIsoDay(value)),
    onDeleteCancel: () => setConfirmingDelete(false),
    onDeleteConfirm: () => removePlan.mutate(id),
    onDeleteRequest: () => setConfirmingDelete(true),
    onFeeChange: setFee,
    onFromChange: setFromAccountId,
    onMarkCandidate: (accountId: string) =>
      markWallet.mutate({
        accountId,
        id,
        openingRate: openingText ? parseRate(openingText) : undefined,
        today,
      }),
    onNameChange: setName,
    onOpeningChange: setOpeningText,
    onOwnerChange: setOwner,
    onPaidChange: setPaid,
    onReceivedChange: setReceived,
    onSave,
    onTargetChange: setTarget,
    onToChange: setToAccountId,
    onWalletChange: setWalletAccountId,
    openingText,
    owner,
    paid,
    planTarget,
    preview,
    received,
    toId,
    tripName: trip?.name ?? "",
    view,
    wallet,
    walletId,
    wallets,
  };
}

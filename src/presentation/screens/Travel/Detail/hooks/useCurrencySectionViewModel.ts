import { useEffect, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { CurrencyView } from "@domain/entities/travel/TripCurrencyEntities";
import { Trip } from "@domain/entities/travel/TripEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import { useTranslationLocale } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import {
  boughtPercent,
  versusTodayOf,
} from "@screens/Travel/models/currencyModel";
import { localToday } from "@screens/Travel/models/tripDates";

export type CurrencyMode =
  | "buy"
  | "count"
  | "exchange"
  | "plan"
  | "wallet"
  | "walletMark";

export default useCurrencySectionViewModel;

export type CurrencySectionVM = ReturnType<typeof useCurrencySectionViewModel>;

// Spec 162 section 8 ("Câmbio e carteiras"): right after the budget, only for a trip with a destination currency. The
// query is its own (a finance write marks it stale); every action opens the one currency modal in its mode.
function useCurrencySectionViewModel(trip: Trip, canWrite: boolean) {
  const { getLocale } = useTranslationLocale();
  const { openModal } = useModalNavigation();
  const today = localToday();
  const enabled = !!trip.currency && trip.currency !== "BRL";
  const [keptLeftover, setKeptLeftover] = useState(false);
  const query = useQuery<CurrencyView>({
    cacheKey: travelKeys.currency(trip.id, today),
    enabled,
    fetch: async () =>
      useCases.getCurrencyUseCase.execute({ id: trip.id, today }),
  });
  const unmark = useMutation({
    cacheKey: [useCases.unmarkWalletUseCase.uniqueName],
    fetch: useCases.unmarkWalletUseCase.execute,
  });
  useEffect(() => {
    if (unmark.status === "success") {
      void invalidateTravel();
    }
  }, [unmark.status]);

  const view = query.data;
  const readOnly = (view?.readOnly ?? false) || trip.readOnly;
  const canEdit = canWrite && !readOnly;
  const afterTrip = !!view?.leftover;

  function open(mode: CurrencyMode, accountId?: string) {
    openModal("travel_currency", {
      accountId,
      id: trip.id,
      mode,
      ownerId: trip.owner.id,
    });
  }

  return {
    average: view?.average ?? null,
    boughtPercent: view?.plan ? boughtPercent(view.plan) : 0,
    canEdit,
    currency: trip.currency ?? "",
    errorKey:
      query.error && !view ? ("travel.currency.error" as const) : undefined,
    hidden: !enabled,
    isEmpty: !!view && view.purchases.length === 0 && view.wallets.length === 0,
    isLoading: query.isFetching && !view,
    keepLeftover: keptLeftover,
    languageTag: getLocale().languageTag,
    onAlert: () => open("plan"),
    onBuy: () => open("buy"),
    onCount: (accountId: string) => open("count", accountId),
    onCreateWallet: () => open("wallet"),
    onExchangeBack: () => open("exchange"),
    onKeepLeftover: () => setKeptLeftover(true),
    onMarkWallet: () => open("walletMark"),
    onPlan: () => open("plan"),
    onRetry: async () => query.refetch(),
    onUnmark: (accountId: string) => unmark.mutate({ accountId, id: trip.id }),
    showLeftover: afterTrip && !keptLeftover,
    versusToday: versusTodayOf(view?.diffBp ?? null),
    view,
  };
}

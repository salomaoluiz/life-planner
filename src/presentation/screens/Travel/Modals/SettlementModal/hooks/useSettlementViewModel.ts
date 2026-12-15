import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import AccountDTO from "@application/dto/financial/AccountDTO";
import OwnerDTO from "@application/dto/user/OwnerDTO";
import { financeKeys } from "@application/queryKeys/financeKeys";
import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { Trip } from "@domain/entities/travel/TripEntities";
import { FxRate } from "@domain/entities/travel/TripExpenseEntities";
import {
  SettlementCandidates,
  SettlementFinanceMode,
  SettlementsPage,
} from "@domain/entities/travel/TripSettlementEntities";
import { effectOf, overpaidBy } from "@domain/services/travel/settlementEffect";
import { useQuery } from "@infrastructure/fetcher";
import useOwnerScopedQuery from "@presentation/hooks/useOwnerScopedQuery";
import { useTranslation } from "@presentation/i18n";
import invalidateFinanceData from "@screens/Financial/hooks/invalidateFinanceData";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import useTripSplit from "@screens/Travel/hooks/useTripSplit";
import {
  financeDirection,
  financeModesFor,
  labelOfKey,
} from "@screens/Travel/models/settlementModel";
import { localToday } from "@screens/Travel/models/tripDates";
import { toIsoDay } from "@screens/Travel/models/tripForm";

const HOUSEHOLD = "HOUSEHOLD";

export type SettlementVM = ReturnType<typeof useSettlementViewModel>;

export default useSettlementViewModel;

interface AccountsData {
  accounts: AccountDTO[];
  owners: OwnerDTO[];
}

// Spec 160 FR 1 to 14, 22 ("Web · Registrar pagamento"): who paid whom, the amount (BRL or the trip currency with the
// rate of the day), the date, the note, the choice "In Finances" with its account or candidate, and the effect on both
// balances before saving. The same modal edits a payment.
function useSettlementViewModel() {
  const params = useLocalSearchParams<{
    amount?: string;
    from?: string;
    settlementId?: string;
    to?: string;
    tripId: string;
  }>();
  const { closeModal } = useModalNavigation();
  const { t } = useTranslation();
  const tripQuery = useQuery<Trip>({
    cacheKey: travelKeys.trip(params.tripId),
    fetch: async () =>
      useCases.getTripUseCase.execute({
        id: params.tripId,
        today: localToday(),
      }),
  });
  const splitQuery = useTripSplit(params.tripId);
  const storedQuery = useQuery<SettlementsPage>({
    cacheKey: travelKeys.settlements(params.tripId),
    enabled: !!params.settlementId,
    fetch: async () =>
      useCases.getTripSettlementsUseCase.execute({ id: params.tripId }),
  });
  const accountsQuery = useOwnerScopedQuery<AccountsData>({
    cacheKey: financeKeys.accounts.raw("travel-settlement"),
    fetch: async (owners) => ({
      accounts: await useCases.getFinancialAccountsUseCase.execute(
        owners.map((owner) => owner.id),
      ),
      owners,
    }),
  });
  const trip = tripQuery.data;
  const split = splitQuery.data;
  const stored = params.settlementId
    ? storedQuery.data?.items.find((item) => item.id === params.settlementId)
    : undefined;
  const groups = split?.groups ?? [];
  const suggestion = split?.settlement?.suggestion ?? [];
  const firstDebtor =
    groups.find((group) => group.net < 0)?.key ??
    groups.find((group) => group.key !== HOUSEHOLD)?.key ??
    "";
  const [from, setFrom] = useState(params.from ?? "");
  const [to, setTo] = useState(params.to ?? HOUSEHOLD);
  const [amount, setAmount] = useState(Number(params.amount ?? 0));
  const [currency, setCurrency] = useState("BRL");
  const [date, setDate] = useState(localToday());
  const [note, setNote] = useState("");
  const [waived, setWaived] = useState(false);
  const [mode, setMode] = useState<SettlementFinanceMode>("CREATE");
  const [accountId, setAccountId] = useState("");
  const [candidateId, setCandidateId] = useState("");
  const [manualRate, setManualRate] = useState<string>();
  const [editingRate, setEditingRate] = useState(false);
  const [rate, setRate] = useState<FxRate>();
  const [rateMissing, setRateMissing] = useState(false);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);

  // The first debtor pays the household by default (the suggestion fills the amount).
  useEffect(() => {
    if (stored || params.from || from || !firstDebtor) {
      return;
    }

    const first = suggestion.find((item) => item.from === firstDebtor);

    setFrom(firstDebtor);
    setTo(first?.to ?? HOUSEHOLD);
    setAmount(first?.amount ?? 0);
  }, [firstDebtor, stored]);
  useEffect(() => {
    if (!stored) {
      return;
    }

    setFrom(stored.from ?? "");
    setTo(stored.to ?? HOUSEHOLD);
    setAmount(stored.amount);
    setCurrency(stored.currency);
    setDate(stored.date);
    setNote(stored.note ?? "");
    setWaived(stored.kind === "WAIVED");
    setMode(stored.financeMode);
    setAccountId("");
    setManualRate(
      stored.fxRateSource === "MANUAL"
        ? (stored.fxRate ?? undefined)
        : undefined,
    );
  }, [stored]);
  useEffect(() => {
    setRate(undefined);
    setRateMissing(false);

    if (currency === "BRL") {
      return;
    }

    let live = true;

    useCases.getFxRateUseCase
      .execute({ currency, date })
      .then((found) => live && setRate(found))
      .catch(() => live && setRateMissing(true));

    return () => {
      live = false;
    };
  }, [currency, date]);

  const direction = financeDirection(from, to);
  const modes = financeModesFor(from, to, waived);
  const effectiveMode: SettlementFinanceMode = modes.includes(mode)
    ? mode
    : "NONE";
  const candidatesQuery = useQuery<SettlementCandidates>({
    cacheKey: travelKeys.settlementCandidates(
      params.tripId,
      direction,
      currency,
      date,
    ),
    enabled: effectiveMode === "LINK" && direction !== "none",
    fetch: async () =>
      useCases.getSettlementCandidatesUseCase.execute({
        currency,
        date,
        direction: direction as "IN" | "OUT",
        id: params.tripId,
      }),
  });
  const accounts = useMemo(() => {
    const archivedOwners = new Set(
      (accountsQuery.data?.owners ?? [])
        .filter((owner) => owner.archived)
        .map((owner) => owner.id),
    );

    return (accountsQuery.data?.accounts ?? [])
      .filter(
        (account) =>
          account.status === "ACTIVE" &&
          account.currency === currency &&
          !archivedOwners.has(account.ownerId),
      )
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [accountsQuery.data, currency]);
  const candidates = candidatesQuery.data?.items ?? [];
  const candidate = candidates.find((item) => item.id === candidateId);
  const currentAccount =
    accounts.find((account) => account.id === accountId)?.id ??
    accounts.find((account) => account.isFavorite)?.id ??
    accounts[0]?.id ??
    "";
  const travelers = trip?.travelers ?? [];
  const householdLabel = t("travel.split.household");

  function nameOf(travelerId: string): string {
    return travelers.find((item) => item.id === travelerId)?.name ?? "";
  }

  function labelOf(key: string): string {
    return labelOfKey(key, groups, nameOf, householdLabel);
  }
  const shownAmount =
    effectiveMode === "LINK" ? (candidate?.value ?? 0) : amount;
  const rateValue = Number(manualRate ?? rate?.rate ?? 0);
  const amountBrl =
    currency === "BRL" ? shownAmount : Math.round(shownAmount * rateValue);
  const lines =
    from && to && from !== to
      ? effectOf(
          groups.map((group) => ({ key: group.key, net: group.net })),
          { amountBrl, from, to },
          stored && stored.from && stored.to
            ? {
                amountBrl: stored.amountBrl,
                from: stored.from,
                to: stored.to,
              }
            : undefined,
        )
      : [];
  const fromLine = lines.find((line) => line.key === from);
  const currencies = ["BRL", ...(trip?.currency ? [trip.currency] : [])];
  const canSave =
    !saving &&
    !!from &&
    !!to &&
    from !== to &&
    (effectiveMode === "LINK" ? !!candidate : amount > 0) &&
    (effectiveMode !== "CREATE" || !!currentAccount) &&
    (currency === "BRL" || !!manualRate || !!rate);

  async function save() {
    setSaving(true);
    setFailed(false);

    try {
      const fields = {
        currency,
        financeMode: effectiveMode,
        from,
        ...(manualRate && currency !== "BRL" ? { fxRate: manualRate } : {}),
        kind: waived ? ("WAIVED" as const) : ("PAYMENT" as const),
        note: note.trim() || null,
        to,
        ...(effectiveMode === "LINK"
          ? { transactionId: candidate?.id }
          : { amount, date }),
        ...(effectiveMode === "CREATE" ? { accountId: currentAccount } : {}),
      };

      if (params.settlementId) {
        const { kind: ignored, ...changes } = fields;

        void ignored;
        await useCases.updateTripSettlementUseCase.execute({
          ...changes,
          id: params.settlementId,
        });
      } else {
        await useCases.createTripSettlementUseCase.execute({
          ...fields,
          tripId: params.tripId,
        });
      }

      await invalidateTravel();
      await invalidateFinanceData();
      closeModal();
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }

  return {
    accountId: currentAccount,
    accountOptions: accounts.map((account) => ({
      label: account.name,
      value: account.id,
    })),
    amount,
    candidateId,
    candidates,
    candidatesLoading: candidatesQuery.isFetching && !candidatesQuery.data,
    canSave,
    currencies,
    currency,
    date,
    direction,
    editingRate,
    effectiveMode,
    failed,
    fromKey: from,
    groupOptions: groups.map((group) => ({
      label: labelOf(group.key),
      value: group.key,
    })),
    isEditing: !!params.settlementId,
    isLoading:
      (tripQuery.isFetching && !trip) || (splitQuery.isFetching && !split),
    labelOf,
    lines,
    manualRate,
    modes,
    note,
    onAccount: setAccountId,
    onAmount: setAmount,
    onCandidate: setCandidateId,
    onClose: closeModal,
    onCurrency: setCurrency,
    onDate: (value?: Date) => value && setDate(toIsoDay(value)),
    onEditRate: () => setEditingRate((current) => !current),
    onFrom: (value: string) => {
      setFrom(value);

      if (value === to) {
        setTo(groups.find((group) => group.key !== value)?.key ?? "");
      }
    },
    onManualRate: (value: string) => setManualRate(value || undefined),
    onMode: (value: string) => setMode(value as SettlementFinanceMode),
    onNote: setNote,
    onSave: save,
    onTo: setTo,
    onWaived: () => setWaived((current) => !current),
    overpaid: overpaidBy(fromLine),
    rate,
    rateMissing,
    saving,
    toKey: to,
    waived,
  };
}

import { useEffect, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import {
  CurrencyCode,
  DEFAULT_CURRENCY,
} from "@domain/entities/financial/Currency";
import { FxRate } from "@domain/entities/travel/TripExpenseEntities";
import { useQuery } from "@infrastructure/fetcher";
import { useLocaleTag } from "@presentation/i18n";
import {
  computeLocalValue,
  normalizeRate,
  rateText,
} from "@screens/Financial/Transactions/models/localAmount";
import useTravelMode from "@screens/Travel/hooks/useTravelMode";

export type TripFieldVM = ReturnType<typeof useTripFieldViewModel>;

interface LockedTrip {
  currency?: string;
  id: string;
  name?: string;
}

interface Params {
  // `YYYY-MM-DD` of the row, for the rate of that day.
  dateIso: string;
  isEditing: boolean;
  // A single expense or income: not an installment plan or a recurrence (spec 145 rule 9).
  isSingleRow: boolean;
  // Spec 144: opened from a trip, so the trip is locked in the form.
  lockedTrip?: LockedTrip;
  sourceCurrency: CurrencyCode;
}

interface TripChoice {
  currency?: string;
  id: string;
  name: string;
}

// Spec 145 FR 5, 6, 9, 10: the "Trip" field (filled by the travel mode, clearable), and the local-currency block of a
// trip expense on a BRL account or card.
function useTripFieldViewModel(params: Params) {
  const localeTag = useLocaleTag();
  const locked = params.lockedTrip;
  const mode = useTravelMode(!params.isEditing && !locked);
  const modeTrips: TripChoice[] = (mode.data?.trips ?? []).map((trip) => ({
    currency: trip.currency ?? undefined,
    id: trip.id,
    name: trip.name,
  }));
  const [pickedId, setPickedId] = useState<string>();
  const [isCleared, setCleared] = useState(false);

  let trip: TripChoice | undefined;

  if (locked) {
    trip = {
      currency: locked.currency,
      id: locked.id,
      name: locked.name ?? "",
    };
  } else if (!isCleared && !params.isEditing) {
    trip =
      modeTrips.find((item) => item.id === pickedId) ??
      modeTrips.find((item) => item.id === mode.data?.defaultTripId) ??
      modeTrips[0];
  }

  const tripCurrency = trip?.currency;
  const isLocalVisible =
    !!trip &&
    !!tripCurrency &&
    tripCurrency !== DEFAULT_CURRENCY &&
    params.sourceCurrency === DEFAULT_CURRENCY &&
    params.isSingleRow &&
    !params.isEditing;

  const [amountCents, setAmountCents] = useState(0);
  const [rateInput, setRateInput] = useState("");
  const [isRateEdited, setRateEdited] = useState(false);
  const fx = useQuery<FxRate | null>({
    cacheKey: travelKeys.fxRate(tripCurrency ?? "", params.dateIso),
    enabled: isLocalVisible,
    fetch: async () => {
      try {
        return await useCases.getFxRateUseCase.execute({
          currency: tripCurrency as string,
          date: params.dateIso,
        });
      } catch {
        // No source answered: the field stays empty and required (spec 145 rule 10).
        return null;
      }
    },
  });

  // The fetched rate fills the field until the user types their own.
  useEffect(() => {
    if (isLocalVisible && fx.data && !isRateEdited) {
      setRateInput(rateText(fx.data.rate, localeTag));
    }
  }, [fx.data, isLocalVisible, isRateEdited, localeTag]);

  // Clearing the trip (or an account in another currency) discards what was typed in the block.
  useEffect(() => {
    if (!isLocalVisible) {
      setAmountCents(0);
      setRateInput("");
      setRateEdited(false);
    }
  }, [isLocalVisible]);

  const fxRate = normalizeRate(rateInput);
  const isFilled = isLocalVisible && amountCents > 0;
  const valueCents =
    isFilled && fxRate
      ? computeLocalValue(amountCents, fxRate, tripCurrency as string)
      : undefined;
  const fetchedSource = fx.data?.source;
  let source: "AWESOMEAPI" | "MANUAL" | "PTAX" = "MANUAL";

  if (
    !isRateEdited &&
    (fetchedSource === "AWESOMEAPI" || fetchedSource === "PTAX")
  ) {
    source = fetchedSource;
  }

  return {
    field: {
      canPick: !locked && modeTrips.length > 1,
      isCleared,
      isLocked: !!locked,
      modeTrips,
      name: trip?.name ?? "",
      onClear: () => setCleared(true),
      onPick: (id: string) => {
        setPickedId(id);
        setCleared(false);
      },
      onRestore: () => setCleared(false),
      restoreName:
        modeTrips.find((item) => item.id === pickedId)?.name ??
        modeTrips.find((item) => item.id === mode.data?.defaultTripId)?.name ??
        modeTrips[0]?.name ??
        "",
      showBadge: !locked && !!trip,
      // The field exists for a locked trip, or while a travel mode is on (even cleared: "No trip" + "Use <trip>").
      visible: !params.isEditing && (!!locked || modeTrips.length > 0),
    },
    local: {
      amountCents,
      currency: (tripCurrency ?? DEFAULT_CURRENCY) as CurrencyCode,
      hasRateError: isLocalVisible && fx.data === null && !isRateEdited,
      isFilled,
      isLoadingRate: isLocalVisible && fx.data === undefined,
      onAmountChange: setAmountCents,
      onRateChange: (text: string) => {
        setRateEdited(true);
        setRateInput(text);
      },
      // What the API gets: all four fields together, only when the amount and the rate are both valid.
      payload:
        isFilled && fxRate
          ? {
              fxRate,
              fxRateSource: source,
              originalAmount: amountCents,
              originalCurrency: tripCurrency as string,
            }
          : undefined,
      rateDate: params.dateIso,
      rateInvalid: isFilled && !fxRate,
      rateText: rateInput,
      valueCents,
      visible: isLocalVisible,
    },
    tripCurrency: trip?.currency,
    tripId: trip?.id,
    tripName: trip?.name,
    // Spec 162 FR 20: the wallets of the trip of a new row, only while the travel mode picks it.
    walletAccountIds:
      !locked && trip && trip.id === mode.data?.defaultTripId
        ? (mode.data?.walletAccountIds ?? [])
        : [],
  };
}

export default useTripFieldViewModel;

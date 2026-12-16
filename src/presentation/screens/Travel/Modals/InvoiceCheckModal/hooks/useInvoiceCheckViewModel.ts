import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { ConfirmItemsInvalid } from "@domain/entities/errors";
import {
  ClosingGroupRows,
  ConfirmItem,
} from "@domain/entities/travel/TripClosingEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import { useTranslationLocale } from "@presentation/i18n";
import invalidateFinanceData from "@screens/Financial/hooks/invalidateFinanceData";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import {
  CheckMode,
  isValidRate,
  normalizeRate,
  parseIofBp,
  rowBases,
  totalsOf,
} from "@screens/Travel/models/invoiceCheck";
import { localToday } from "@screens/Travel/models/tripDates";

export type InvoiceCheckVM = ReturnType<typeof useInvoiceCheckViewModel>;

export default useInvoiceCheckViewModel;

function iofText(iofBp: number): string {
  return (iofBp / 100).toFixed(2);
}

// Spec 163 FR 5-14: the rows of one invoice group, two modes (value per row, one bank rate), the IOF % remembered per
// user, and "Confirm N" sending the whole group in ONE call. The totals are a preview; the server result wins.
function useInvoiceCheckViewModel() {
  const { id, key } = useLocalSearchParams<{ id: string; key: string }>();
  const { closeModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const today = localToday();
  const [mode, setMode] = useState<CheckMode>("ROWS");
  const [rateText, setRateText] = useState<string>();
  const [iofInput, setIofInput] = useState<string>();
  const [typed, setTyped] = useState<Record<string, number | undefined>>({});
  const [failed, setFailed] = useState<string[]>([]);
  const [confirmingAccept, setConfirmingAccept] = useState(false);

  const query = useQuery<ClosingGroupRows>({
    cacheKey: travelKeys.closingGroup(id, key),
    fetch: async () =>
      useCases.getClosingGroupUseCase.execute({ id, key, today }),
  });
  const confirm = useMutation({
    cacheKey: [useCases.confirmEstimatedAmountsUseCase.uniqueName],
    fetch: useCases.confirmEstimatedAmountsUseCase.execute,
  });
  const preference = useMutation({
    cacheKey: [useCases.setClosingPreferenceUseCase.uniqueName],
    fetch: useCases.setClosingPreferenceUseCase.execute,
  });
  const data = query.data;
  const rows = useMemo(() => data?.rows ?? [], [data]);
  const rate = rateText ?? data?.averageRate ?? "";
  const iofValue = iofInput ?? iofText(data?.iofBp ?? 350);
  const iofBp = parseIofBp(iofValue);
  const hasRate = rows.some((row) => row.originalAmount !== null);
  const bases = useMemo(
    () => rowBases(rows, mode, rate, typed),
    [rows, mode, rate, typed],
  );
  const totals = useMemo(
    () => totalsOf(rows, bases, iofBp ?? data?.iofBp ?? 350),
    [rows, bases, iofBp, data],
  );
  const paidCount = rows.filter((row) => row.invoicePaid).length;
  const rateInvalid = mode === "RATE" && !isValidRate(rate);
  const canConfirm = rows.length > 0 && iofBp !== null && !rateInvalid;

  useEffect(() => {
    if (confirm.status === "success") {
      if (iofBp !== null && data && iofBp !== data.iofBp) {
        preference.mutate(iofBp);
      }
      void invalidateTravel();
      void invalidateFinanceData();
      closeModal();
    }
  }, [confirm.status]);

  useEffect(() => {
    const error = confirm.error;

    setFailed(
      error instanceof ConfirmItemsInvalid
        ? error.errors.map((item) => item.id)
        : [],
    );
  }, [confirm.error]);

  function send(acceptAll: boolean) {
    if (!canConfirm && !acceptAll) {
      return;
    }

    const items: ConfirmItem[] = rows.map((row) => {
      if (acceptAll || row.invoicePaid) {
        return { accept: true, id: row.id };
      }
      if (mode === "RATE" && row.originalAmount !== null) {
        return { id: row.id, rate: normalizeRate(rate) };
      }

      return { base: bases[row.id], id: row.id };
    });

    setConfirmingAccept(false);
    confirm.mutate({ iofBp: acceptAll ? undefined : (iofBp ?? 350), items });
  }

  return {
    acceptConfirming: confirmingAccept,
    averageRate: data?.averageRate ?? null,
    bases,
    canConfirm,
    confirmCount: rows.length,
    errorKey:
      query.error && !data ? ("travel.closing.error" as const) : undefined,
    failed,
    group: data?.group,
    hasRate,
    iofInvalid: iofBp === null,
    iofText: iofValue,
    isLoading: query.isFetching && !data,
    isSaving: confirm.status === "pending",
    languageTag: getLocale().languageTag,
    mode,
    onAcceptAllCancel: () => setConfirmingAccept(false),
    onAcceptAllConfirm: () => send(true),
    onAcceptAllRequest: () => setConfirmingAccept(true),
    onClose: closeModal,
    onConfirm: () => send(false),
    onIofChange: setIofInput,
    onModeChange: setMode,
    onRateChange: setRateText,
    onRetry: async () => query.refetch(),
    onRowChange: (rowId: string, cents: number) =>
      setTyped((current) => ({ ...current, [rowId]: cents })),
    paidCount,
    rate,
    rateInvalid,
    rows,
    saveFailed: !!confirm.error && failed.length === 0,
    totals,
  };
}

import { useState } from "react";

import { useLocaleTag, useTranslation } from "@presentation/i18n";
import useRoutinePointsLedger from "@screens/Routine/hooks/useRoutinePointsLedger";
import { localToday } from "@screens/Routine/models/dates";
import {
  canShiftMonth,
  monthOf,
  monthTitle,
  shiftMonth,
} from "@screens/Routine/models/pointsMonth";

import { toLedgerLines } from "../models/ledgerLines";

// Spec 189 FR 21: the statement of one month (the current one first; up to 24 back) of the viewer's own lines. Shared by
// the wide screen's column and the compact ledger screen.
function usePointsLedgerModel(familyId: string | undefined) {
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const current = monthOf(localToday());
  const [month, setMonth] = useState(current);
  const ledger = useRoutinePointsLedger(familyId, month);
  const format = new Intl.NumberFormat(languageTag);
  const summary = ledger.summary;

  return {
    canNext: canShiftMonth(month, current, 1),
    canPrev: canShiftMonth(month, current, -1),
    hasMore: ledger.hasMore,
    isError: ledger.isError,
    isLoading: ledger.isLoading,
    lines: toLedgerLines(ledger.items, t, languageTag, format),
    loadingMore: ledger.loadingMore,
    monthLabel: monthTitle(month, languageTag),
    onLoadMore: () => void ledger.loadMore(),
    onNext: () => setMonth(shiftMonth(month, 1)),
    onPrev: () => setMonth(shiftMonth(month, -1)),
    onRetry: ledger.retry,
    summary: summary
      ? t("routines.points.ledger.summary", {
          earned: format.format(summary.earned),
          reserved: format.format(summary.reserved),
          spent: format.format(summary.spent),
        })
      : undefined,
  };
}

export default usePointsLedgerModel;

import { useCallback } from "react";

import {
  RoutineConsumption,
  RoutineRestored,
} from "@domain/entities/routine/RoutineStockEntities";
import {
  stockRestoredText,
  stockToastText,
} from "@domain/services/routine/stockToastText";
import { useTranslation, useTranslationLocale } from "@presentation/i18n";

// Spec 186 decision 10: how long the toast of a mark that touched the stock stays (the plain "done" toast is shorter).
export const STOCK_TOAST_MS = 6000;

export type StockMarkResultVM = ReturnType<typeof useStockMarkResult>;

export interface StockMarkToast {
  durationMs: number;
  hint?: string;
  message: string;
}

// Spec 186 FR 18: the toast text of a mark answer: what was taken out of the stock (`consumption`) or put back
// (`restored`). `null` when the answer holds nothing to say (a task without links), so the caller shows its usual toast.
function useStockMarkResult() {
  const { t } = useTranslation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;

  const toast = useCallback(
    (consumption: RoutineConsumption[]): null | StockMarkToast => {
      if (consumption.length === 0) {
        return null;
      }

      const text = stockToastText(consumption, t, languageTag);

      return {
        durationMs: STOCK_TOAST_MS,
        ...(text.hint === "" ? {} : { hint: text.hint }),
        message: text.title,
      };
    },
    [t, languageTag],
  );

  const restoredToast = useCallback(
    (restored: RoutineRestored[]): null | StockMarkToast => {
      if (restored.length === 0) {
        return null;
      }

      return {
        durationMs: STOCK_TOAST_MS,
        message: stockRestoredText(restored, t, languageTag),
      };
    },
    [t, languageTag],
  );

  return { restoredToast, toast };
}

export default useStockMarkResult;

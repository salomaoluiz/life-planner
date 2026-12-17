import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import { useCases } from "@application/useCases";
import {
  CurrencyCode,
  DEFAULT_CURRENCY,
} from "@domain/entities/financial/Currency";
import { useMutation } from "@infrastructure/fetcher";
import { useLocaleTag } from "@presentation/i18n";
import invalidateFinanceData from "@screens/Financial/hooks/invalidateFinanceData";
import {
  amountDifference,
  effectiveRate,
  rateText,
} from "@screens/Financial/Transactions/models/localAmount";
import { getFinancialErrorMessageKey } from "@screens/Financial/utils/financialErrorMessage";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import { iofFor, parseIofBp } from "@screens/Travel/models/invoiceCheck";

export type ConfirmAmountVM = ReturnType<typeof useConfirmAmountViewModel>;

type ConfirmAmountParams = {
  date?: string;
  description?: string;
  // BRL cents of the estimate, as text.
  estimatedCents: string;
  fxRate: string;
  id: string;
  // Minor units of the original currency, as text.
  originalAmount: string;
  originalCurrency: string;
  sourceName?: string;
};

export default useConfirmAmountViewModel;

// Spec 145 rule 17, 18: the real BRL amount of an estimated trip expense (the invoice amount, IOF included). The
// original amount and the entry rate stay saved.
function useConfirmAmountViewModel() {
  const { closeModal } = useModalNavigation();
  const localeTag = useLocaleTag();
  const params = useLocalSearchParams<ConfirmAmountParams>();
  const estimatedCents = Number(params.estimatedCents ?? 0);
  const originalAmount = Number(params.originalAmount ?? 0);
  const originalCurrency = (params.originalCurrency ??
    DEFAULT_CURRENCY) as CurrencyCode;
  const [amountCents, setAmountCents] = useState(estimatedCents);
  const [submitted, setSubmitted] = useState(false);
  // Spec 163 FR 10: the invoice amount is without IOF; the IOF % adds it and the server stores it apart.
  const [iofText, setIofText] = useState("0");
  const confirmMutation = useMutation({
    cacheKey: [useCases.confirmTransactionAmountUseCase.uniqueName],
    fetch: useCases.confirmTransactionAmountUseCase.execute,
  });

  useEffect(() => {
    if (confirmMutation.status === "success") {
      void invalidateFinanceData();
      void invalidateTravel();
      closeModal();
    }
  }, [confirmMutation.status]);

  const iofBp = parseIofBp(iofText);
  const iof = iofBp === null ? 0 : iofFor(amountCents, iofBp);
  const isValid = amountCents > 0 && iofBp !== null;

  function onConfirm() {
    setSubmitted(true);

    if (!isValid) {
      return;
    }

    confirmMutation.mutate(
      iof > 0
        ? { id: params.id, iofAmount: iof, value: amountCents + iof }
        : { id: params.id, value: amountCents },
    );
  }

  return {
    amountCents,
    amountError:
      submitted && !isValid
        ? ("financial.confirmAmount.errors.amount" as const)
        : undefined,
    date: params.date,
    description: params.description ?? "",
    difference: amountDifference(estimatedCents, amountCents + iof),
    effectiveRate: isValid
      ? effectiveRate(amountCents, originalAmount, originalCurrency)
      : undefined,
    estimatedCents,
    formErrorKey: getFinancialErrorMessageKey(confirmMutation.error),
    iof,
    iofInvalid: submitted && iofBp === null,
    iofText,
    isSaving: confirmMutation.isFetching,
    onAmountChange: setAmountCents,
    onClose: () => closeModal(),
    onConfirm,
    onIofChange: setIofText,
    originalAmount,
    originalCurrency,
    rate: rateText(params.fxRate ?? "", localeTag),
    real: amountCents + iof,
    sourceName: params.sourceName ?? "",
  };
}

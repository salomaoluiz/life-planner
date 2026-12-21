import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { financeKeys } from "@application/queryKeys/financeKeys";
import { useCases } from "@application/useCases";
import { todayCalendarDate } from "@data/models/financial/calendarDate";
import {
  FinancingMode,
  FinancingSimulationEntity,
} from "@domain/entities/financial/FinancingEntity";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import useOwnerScopedQuery from "@presentation/hooks/useOwnerScopedQuery";
import { useLocaleTag } from "@presentation/i18n";
import invalidateFinanceData from "@screens/Financial/hooks/invalidateFinanceData";
import { getFinancialErrorMessageKey } from "@screens/Financial/utils/financialErrorMessage";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

type FinancingActionsVM = ReturnType<typeof useFinancingActionsViewModel>;
type FinancingActionTab = "adjust" | "amortize" | "term";

export type { FinancingActionsVM, FinancingActionTab };
export default useFinancingActionsViewModel;

function addMonths(month: string, count: number): string {
  const [year, value] = month.split("-").map(Number);
  const index = year * 12 + (value - 1) + count;

  return `${String(Math.floor(index / 12)).padStart(4, "0")}-${String((index % 12) + 1).padStart(2, "0")}`;
}

// Spec 167 FR 19-24: "Amortizar" | "Ajustar saldo devedor" | "Mudar parcelas", with the "Depois desta mudança" panel.
function useFinancingActionsViewModel() {
  const { closeModal } = useModalNavigation();
  const languageTag = useLocaleTag();
  const params = useLocalSearchParams<{
    amount?: string;
    id: string;
    mode?: string;
    tab?: string;
  }>();
  const id = String(params.id ?? "");
  const today = todayCalendarDate();
  const [tab, setTab] = useState<FinancingActionTab>(
    params.tab === "adjust" || params.tab === "term" ? params.tab : "amortize",
  );
  const [amountCents, setAmountCents] = useState(
    Number(params.amount ?? 0) || 1000000,
  );
  const [date, setDate] = useState(today);
  const [accountId, setAccountId] = useState<string>();
  const [mode, setMode] = useState<FinancingMode>(
    params.mode === "REDUCE_TERM" ? "REDUCE_TERM" : "REDUCE_INSTALLMENT",
  );
  const [balanceCents, setBalanceCents] = useState<number>();
  const [installmentsText, setInstallmentsText] = useState<string>();
  const [submitted, setSubmitted] = useState(false);

  const detail = useOwnerScopedQuery({
    cacheKey: financeKeys.financings.raw("detail", id, today),
    fetch: async () =>
      useCases.getFinancialFinancingUseCase.execute({
        id,
        locale: languageTag,
        today,
      }),
  });
  const accounts = useOwnerScopedQuery({
    cacheKey: financeKeys.accounts.raw(),
    fetch: async (owners) =>
      useCases.getFinancialAccountsUseCase.execute(
        owners.map((owner) => owner.id),
      ),
  });
  const financing = detail.data?.financing;
  const next = financing?.next ?? null;

  const valid = amountCents > 0 && date <= today;
  const simulation = useQuery<FinancingSimulationEntity>({
    cacheKey: financeKeys.financings.raw(
      "simulate",
      id,
      today,
      String(amountCents),
      mode,
    ),
    enabled: tab === "amortize" && !!financing && !!next && amountCents > 0,
    fetch: async () =>
      useCases.simulateFinancialFinancingUseCase.execute({
        amount: amountCents,
        id,
        locale: languageTag,
        mode,
        today,
      }),
  });

  const amortizeMutation = useMutation({
    cacheKey: [useCases.amortizeFinancialFinancingUseCase.uniqueName],
    fetch: useCases.amortizeFinancialFinancingUseCase.execute,
  });
  const adjustMutation = useMutation({
    cacheKey: [useCases.adjustFinancialFinancingBalanceUseCase.uniqueName],
    fetch: useCases.adjustFinancialFinancingBalanceUseCase.execute,
  });
  const termMutation = useMutation({
    cacheKey: [useCases.changeFinancialFinancingTermUseCase.uniqueName],
    fetch: useCases.changeFinancialFinancingTermUseCase.execute,
  });

  useEffect(() => {
    if (
      amortizeMutation.status === "success" ||
      adjustMutation.status === "success" ||
      termMutation.status === "success"
    ) {
      void invalidateFinanceData();
      closeModal();
    }
  }, [amortizeMutation.status, adjustMutation.status, termMutation.status]);

  const balance = balanceCents ?? financing?.balance ?? 0;
  const installmentsValue = Number(
    installmentsText ?? financing?.remainingInstallments ?? 0,
  );
  const termValid =
    Number.isInteger(installmentsValue) &&
    installmentsValue >= 1 &&
    installmentsValue <= 600;
  const effects = useMemo(() => {
    if (!financing || !next) {
      return [];
    }
    if (tab === "adjust") {
      return [
        {
          key: "afterBalance" as const,
          now: balance,
          was: financing.balance,
        },
      ];
    }
    if (tab === "term") {
      return [
        {
          key: "afterLast" as const,
          month: termValid
            ? addMonths(next.month, installmentsValue - 1)
            : undefined,
          was: financing.lastMonth ?? undefined,
        },
        {
          key: "afterInstallment" as const,
          now: termValid
            ? Math.round(financing.balance / installmentsValue) +
              next.interest +
              next.fees
            : undefined,
          was: next.installment,
        },
      ];
    }

    return [];
  }, [financing, next, tab, balance, installmentsValue, termValid]);

  function onSubmit() {
    setSubmitted(true);
    if (!financing) {
      return;
    }
    const base = { id, locale: languageTag, today };

    if (tab === "amortize") {
      if (valid) {
        amortizeMutation.mutate({
          ...base,
          accountId,
          amount: amountCents,
          date,
          mode,
        });
      }
    } else if (tab === "adjust") {
      if (date <= today) {
        adjustMutation.mutate({ ...base, balance, date });
      }
    } else if (termValid) {
      termMutation.mutate({ ...base, installments: installmentsValue });
    }
  }

  return {
    accountId: accountId ?? financing?.accountId ?? "",
    accountOptions: (accounts.data ?? [])
      .filter(
        (account) =>
          account.ownerId === financing?.ownerId &&
          account.status === "ACTIVE" &&
          (account.currency === undefined || account.currency === "BRL"),
      )
      .map((account) => ({ label: account.name, value: account.id })),
    amountCents,
    balance,
    date,
    dateError:
      submitted && date > today
        ? ("financial.financing.actions.futureDate" as const)
        : undefined,
    effects,
    errorKey: getFinancialErrorMessageKey(
      amortizeMutation.error ?? adjustMutation.error ?? termMutation.error,
    ),
    financing,
    installmentsText:
      installmentsText ?? String(financing?.remainingInstallments ?? ""),
    isLoading: !financing,
    isPaidOff: !!financing && !next,
    isSaving:
      amortizeMutation.isFetching ||
      adjustMutation.isFetching ||
      termMutation.isFetching,
    languageTag,
    mode,
    onAccount: setAccountId,
    onAmount: setAmountCents,
    onBalance: setBalanceCents,
    onClose: closeModal,
    onDate: setDate,
    onInstallments: setInstallmentsText,
    onMode: setMode,
    onSubmit,
    onTab: (value: string) => setTab(value as FinancingActionTab),
    simulation: simulation.data,
    submitted,
    tab,
    termError: submitted && !termValid,
    today,
  };
}

import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { financeKeys } from "@application/queryKeys/financeKeys";
import { useCases } from "@application/useCases";
import { todayCalendarDate } from "@data/models/financial/calendarDate";
import {
  FinancingMode,
  FinancingPreviewEntity,
  FinancingSimulationEntity,
} from "@domain/entities/financial/FinancingEntity";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import useOwnerScopedQuery from "@presentation/hooks/useOwnerScopedQuery";
import { useLocaleTag } from "@presentation/i18n";
import invalidateFinanceData from "@screens/Financial/hooks/invalidateFinanceData";
import { getFinancialErrorMessageKey } from "@screens/Financial/utils/financialErrorMessage";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

type FinancingActionsVM = ReturnType<typeof useFinancingActionsViewModel>;
type FinancingActionTab = "adjust" | "amortize" | "term";
// Spec 171 FR 11: "Definir por".
type FinancingTermOption = "amortization" | "amount" | "installments";

export type { FinancingActionsVM, FinancingActionTab, FinancingTermOption };
export default useFinancingActionsViewModel;

function addMonths(month: string, count: number): string {
  const [year, value] = month.split("-").map(Number);
  const index = year * 12 + (value - 1) + count;

  return `${String(Math.floor(index / 12)).padStart(4, "0")}-${String((index % 12) + 1).padStart(2, "0")}`;
}

// Spec 167 FR 19-24 and spec 171 FR 10-11, 16: "Amortizar" | "Ajustar saldo devedor" | "Mudar parcela" (defined by the
// number of installments, the monthly amortization or the installment amount), with the "Depois desta mudança" panel.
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
  const [chosenMode, setMode] = useState<FinancingMode>();
  const [balanceCents, setBalanceCents] = useState<number>();
  const [installmentsText, setInstallmentsText] = useState<string>();
  const [chosenOption, setTermOption] = useState<FinancingTermOption>();
  const [termAmountCents, setTermAmountCents] = useState<number>();
  const [termAmortizationCents, setTermAmortizationCents] = useState<number>();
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
  const isFixed = financing?.termKind === "FIXED_INSTALLMENT";
  // Spec 171 FR 10: a fixed installment financing amortizes by reducing the term unless told otherwise.
  const defaultMode: FinancingMode = isFixed
    ? "REDUCE_TERM"
    : "REDUCE_INSTALLMENT";
  const paramMode =
    params.mode === "REDUCE_TERM" || params.mode === "REDUCE_INSTALLMENT"
      ? params.mode
      : undefined;
  const mode = chosenMode ?? paramMode ?? defaultMode;
  const termOption: FinancingTermOption =
    chosenOption ?? (isFixed ? "amount" : "installments");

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
  const amountValue = termAmountCents ?? financing?.installmentAmount ?? 0;
  const amortizationValue = termAmortizationCents ?? 0;
  const termValid = isTermValid();

  function isTermValid() {
    if (termOption === "amount") {
      return amountValue > 0;
    }
    if (termOption === "amortization") {
      return (
        amortizationValue > 0 &&
        Math.ceil((financing?.balance ?? 0) / amortizationValue) <= 600
      );
    }

    return (
      Number.isInteger(installmentsValue) &&
      installmentsValue >= 1 &&
      installmentsValue <= 600
    );
  }

  // Spec 171 FR 16: the exact figures of an installment amount come from the preview of the balance today.
  const termPreview = useQuery<FinancingPreviewEntity>({
    cacheKey: financeKeys.financings.raw(
      "term-preview",
      id,
      today,
      String(amountValue),
      String(financing?.balance ?? 0),
    ),
    enabled: tab === "term" && termOption === "amount" && termValid && !!next,
    fetch: async () => {
      const current = financing as NonNullable<typeof financing>;

      return useCases.previewFinancialFinancingUseCase.execute({
        accountId: current.accountId,
        amortizationMode: current.mode,
        categoryId: current.categoryId,
        fees: (detail.data?.financing.fees ?? []).map((fee) => ({
          amount: fee.amount,
          name: fee.name,
        })),
        installmentAmount: amountValue,
        locale: languageTag,
        name: current.name,
        owner: current.owner === OwnerType.FAMILY ? "FAMILY" : "USER",
        ownerId: current.ownerId,
        paymentDay: current.paymentDay,
        principal: current.balance,
        rateUnit: current.rateUnit,
        rateValue: current.rateValue,
        startMonth: (next as NonNullable<typeof next>).month,
        today,
      });
    },
  });
  const projected = termPreview.data;
  // Positive: interest saved until the end; negative: "Juros a mais até o fim".
  const interestDelta =
    tab === "term" && termOption === "amount" && projected && financing
      ? financing.interestToPay - projected.interestTotal
      : undefined;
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
    if (tab === "term" && termOption === "amount") {
      return [
        {
          key: "afterInstallment" as const,
          now: amountValue,
          was: next.installment,
        },
        {
          key: "afterAmortization" as const,
          now: projected?.amortizationFirst,
          was: next.amortization,
        },
        {
          count: projected?.installments,
          key: "afterRemaining" as const,
          month: projected?.lastMonth,
          was: financing.lastMonth ?? undefined,
        },
      ];
    }
    if (tab === "term" && termOption === "amortization") {
      const count = termValid
        ? Math.ceil(financing.balance / amortizationValue)
        : undefined;

      return [
        {
          key: "afterLast" as const,
          month:
            count === undefined ? undefined : addMonths(next.month, count - 1),
          was: financing.lastMonth ?? undefined,
        },
        {
          key: "afterInstallment" as const,
          now: termValid
            ? amortizationValue + next.interest + next.fees
            : undefined,
          was: next.installment,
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
  }, [
    financing,
    next,
    tab,
    balance,
    installmentsValue,
    termValid,
    termOption,
    amountValue,
    amortizationValue,
    projected,
  ]);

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
    } else if (termValid && !projected?.belowMinimum) {
      if (termOption === "amount") {
        termMutation.mutate({ ...base, installmentAmount: amountValue });
      } else if (termOption === "amortization") {
        termMutation.mutate({
          ...base,
          monthlyAmortization: amortizationValue,
        });
      } else {
        termMutation.mutate({ ...base, installments: installmentsValue });
      }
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
    installmentAmountCents: amountValue,
    installmentsText:
      installmentsText ?? String(financing?.remainingInstallments ?? ""),
    interestDelta,
    isFixed,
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
    onInstallmentAmount: setTermAmountCents,
    onInstallments: setInstallmentsText,
    onMode: setMode,
    onSubmit,
    onTab: (value: string) => setTab(value as FinancingActionTab),
    onTermAmortization: setTermAmortizationCents,
    onTermOption: (value: FinancingTermOption) => setTermOption(value),
    simulation: simulation.data,
    submitted,
    tab,
    termAmortizationCents: amortizationValue,
    termError: submitted && !termValid,
    termMinimumError: !!projected?.belowMinimum,
    termMinimumInstallment: projected?.minimumInstallment ?? undefined,
    termOption,
    today,
  };
}

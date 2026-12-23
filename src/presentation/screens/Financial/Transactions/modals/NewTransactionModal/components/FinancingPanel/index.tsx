import { View } from "react-native";

import { financeKeys } from "@application/queryKeys/financeKeys";
import { useCases } from "@application/useCases";
import { Callout, Card, Text } from "@components";
import { todayCalendarDate } from "@data/models/financial/calendarDate";
import {
  FinancingDetailResponseEntity,
  FinancingSimulationEntity,
} from "@domain/entities/financial/FinancingEntity";
import { useQuery } from "@infrastructure/fetcher";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import {
  fixedRecordText,
  formatMoney,
  MODE_KEYS,
  shortMonthText,
} from "@screens/Financial/Financing/models/financingFormat";

interface Props {
  amountCents: number;
  financingId: string;
}

const TEST_ID = "financial.transaction.financingPanel";

// Spec 167 FR 16: what the installment is made of and, when the typed amount is higher, what the extra turns into.
function FinancingPanel({ amountCents, financingId }: Props) {
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const today = todayCalendarDate();
  const detail = useQuery<FinancingDetailResponseEntity>({
    cacheKey: financeKeys.financings.raw("detail", financingId, today),
    fetch: async () =>
      useCases.getFinancialFinancingUseCase.execute({
        id: financingId,
        locale: languageTag,
        today,
      }),
  });
  const financing = detail.data?.financing;
  const next = financing?.next ?? null;
  const installment = next?.installment ?? 0;
  const extra = amountCents - installment;
  const isFixed = financing?.termKind === "FIXED_INSTALLMENT";
  const simulation = useQuery<FinancingSimulationEntity>({
    cacheKey: financeKeys.financings.raw(
      "simulate",
      financingId,
      today,
      String(extra),
    ),
    enabled: !!financing && extra > 0,
    fetch: async () =>
      useCases.simulateFinancialFinancingUseCase.execute({
        amount: extra,
        id: financingId,
        locale: languageTag,
        // Spec 171 FR 6: the extra of a fixed installment always reduces the term.
        mode: isFixed ? "REDUCE_TERM" : undefined,
        today,
      }),
  });

  if (!financing || !next) {
    return null;
  }

  // Spec 171 FR 9: more or less than the fixed installment, in the words of that kind.
  const fixedText = isFixed
    ? fixedRecordText({
        amountCents,
        languageTag,
        monthlyRate: financing.monthlyRate,
        next,
        simulation: simulation.data,
      })
    : undefined;

  return (
    <View testID={TEST_ID}>
      <Card variant="raised">
        <Text.BodyStrong
          value={t("financial.financing.panel.title", { name: financing.name })}
        />
        <Text.Caption
          tone="secondary"
          value={`${t("financial.financing.panel.amortization")} ${formatMoney(next.amortization, languageTag)}`}
        />
        <Text.Caption
          tone="secondary"
          value={`${t("financial.financing.panel.interest")} ${formatMoney(next.interest, languageTag)}`}
        />
        <Text.Caption
          tone="secondary"
          value={`${t("financial.financing.panel.fees")} ${formatMoney(next.fees, languageTag)}`}
        />
        <Text.BodyStrong
          value={`${t("financial.financing.panel.installment")} ${formatMoney(installment, languageTag)}`}
        />
        {fixedText ? (
          <Callout
            testID={`${TEST_ID}.fixed`}
            tone={extra > 0 ? "accent" : "warning"}
          >
            <Text.Caption
              tone={extra > 0 ? "accent" : "warning"}
              value={t(fixedText.key, fixedText.params)}
            />
          </Callout>
        ) : null}
        {!isFixed && extra > 0 ? (
          <Callout tone="accent">
            <Text.Caption
              tone="accent"
              value={t("financial.financing.panel.extra", {
                amount: formatMoney(extra, languageTag),
                mode: t(MODE_KEYS[financing.mode]),
              })}
            />
            {simulation.data ? (
              <Text.Caption
                tone="accent"
                value={t("financial.financing.panel.extraEffect", {
                  count: simulation.data.installments,
                  installment: formatMoney(
                    simulation.data.nextInstallment,
                    languageTag,
                  ),
                  month: simulation.data.lastMonth
                    ? shortMonthText(simulation.data.lastMonth, languageTag)
                    : "",
                })}
              />
            ) : null}
          </Callout>
        ) : null}
        {!isFixed && extra < 0 && amountCents > 0 ? (
          <Callout tone="warning">
            <Text.Caption
              tone="warning"
              value={t("financial.financing.panel.short", {
                amount: formatMoney(-extra, languageTag),
              })}
            />
          </Callout>
        ) : null}
        {extra === 0 ? (
          <Text.Caption
            tone="secondary"
            value={t("financial.financing.panel.exact")}
          />
        ) : null}
      </Card>
    </View>
  );
}

export default FinancingPanel;

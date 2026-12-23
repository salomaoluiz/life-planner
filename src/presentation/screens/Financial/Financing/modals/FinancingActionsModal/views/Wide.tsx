import { View } from "react-native";

import {
  AdaptiveViewProps,
  AmountInput,
  BottomSheet,
  Button,
  Callout,
  ChipGroup,
  DateField,
  ErrorState,
  FormColumns,
  SegmentedControl,
  SelectField,
  Text,
  TextField,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import { useBreakpoint } from "@presentation/theme";
import {
  formatMoney,
  shortMonthText,
} from "@screens/Financial/Financing/models/financingFormat";

import { FinancingActionsVM, FinancingTermOption } from "../hooks";
import testIds from "../testIds";

function fromDate(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
function toDate(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);

  return new Date(year, month - 1, day);
}

// Spec 167 section 8 and the "Amortizar, ajustar saldo e mudar parcelas" artboard: fields | "Depois desta mudança".
function Wide({ vm }: AdaptiveViewProps<FinancingActionsVM>) {
  const { t } = useTranslation();
  const compact = useBreakpoint() === "compact";
  const tag = vm.languageTag;
  const financing = vm.financing;
  const fixedKinds = vm.isFixed;

  function wasText(was?: number | string) {
    if (typeof was === "number") {
      return formatMoney(was, tag);
    }

    return was ? shortMonthText(was, tag) : "—";
  }
  function effectValue(effect: FinancingActionsVM["effects"][number]) {
    if ("month" in effect && effect.month) {
      return "count" in effect && effect.count !== undefined
        ? `${effect.count} · ${shortMonthText(effect.month, tag)}`
        : shortMonthText(effect.month, tag);
    }

    return effect.now === undefined ? "—" : formatMoney(effect.now, tag);
  }

  function renderLeft() {
    if (vm.tab === "amortize") {
      return (
        <>
          <AmountInput
            currency="BRL"
            label={t("financial.financing.actions.extraValue")}
            onChange={vm.onAmount}
            testID={testIds.amount}
            value={vm.amountCents}
          />
          <DateField
            error={vm.dateError ? t(vm.dateError) : undefined}
            label={t("financial.financing.actions.date")}
            maxDate={toDate(vm.today)}
            onChange={(date) => date && vm.onDate(fromDate(date))}
            testID={testIds.date}
            value={toDate(vm.date)}
          />
          <SelectField
            closeLabel={t("common.actions.close")}
            label={t("financial.financing.actions.account")}
            onChange={vm.onAccount}
            options={vm.accountOptions}
            sheetTitle={t("financial.financing.actions.account")}
            testID={testIds.account}
            value={vm.accountId || undefined}
          />
          <ChipGroup
            label={t("financial.financing.actions.whenAmortizing")}
            layout="wrap"
            mode="single"
            onChange={(value) =>
              vm.onMode(
                value === "REDUCE_TERM" ? "REDUCE_TERM" : "REDUCE_INSTALLMENT",
              )
            }
            options={[
              {
                label: t(
                  fixedKinds
                    ? "financial.financing.mode.reduceInstallmentNew"
                    : "financial.financing.mode.reduceInstallment",
                ),
                value: "REDUCE_INSTALLMENT",
              },
              {
                label: t(
                  fixedKinds
                    ? "financial.financing.mode.reduceTermKeep"
                    : "financial.financing.mode.reduceTerm",
                ),
                value: "REDUCE_TERM",
              },
            ]}
            testID={testIds.mode}
            value={vm.mode}
          />
          <Text.Caption
            tone="secondary"
            value={t("financial.financing.actions.amortizeHint", {
              amount: formatMoney(vm.amountCents, tag),
            })}
          />
        </>
      );
    }
    if (vm.tab === "adjust") {
      return (
        <>
          <AmountInput
            currency="BRL"
            label={t("financial.financing.actions.adjustValue")}
            onChange={vm.onBalance}
            testID={testIds.balance}
            value={vm.balance}
          />
          <DateField
            error={vm.dateError ? t(vm.dateError) : undefined}
            label={t("financial.financing.actions.adjustDate")}
            maxDate={toDate(vm.today)}
            onChange={(date) => date && vm.onDate(fromDate(date))}
            testID={testIds.date}
            value={toDate(vm.date)}
          />
          <Text.Caption
            tone="secondary"
            value={t("financial.financing.actions.adjustHint")}
          />
        </>
      );
    }

    const kindOptions: {
      label: string;
      testID: string;
      value: FinancingTermOption;
    }[] = [
      {
        label: t("financial.financing.term.installmentsShort"),
        testID: testIds.termKind("installments"),
        value: "installments",
      },
      {
        label: t("financial.financing.term.amortizationShort"),
        testID: testIds.termKind("amortization"),
        value: "amortization",
      },
      {
        label: t("financial.financing.term.amount"),
        testID: testIds.termKind("amount"),
        value: "amount",
      },
    ];
    const onKind = (value: string) =>
      vm.onTermOption(
        value === "amount" || value === "amortization" ? value : "installments",
      );

    return (
      <>
        {compact ? (
          <ChipGroup
            label={t("financial.financing.actions.defineBy")}
            layout="wrap"
            mode="single"
            onChange={onKind}
            options={kindOptions}
            value={vm.termOption}
          />
        ) : (
          <SegmentedControl
            accessibilityLabel={t("financial.financing.actions.defineBy")}
            onChange={onKind}
            options={kindOptions}
            value={vm.termOption}
          />
        )}
        {vm.termOption === "installments" ? (
          <TextField
            error={
              vm.termError ? t("financial.financing.form.errorTerm") : undefined
            }
            keyboardType="number-pad"
            label={t("financial.financing.actions.termValue")}
            onChangeText={vm.onInstallments}
            testID={testIds.installments}
            value={vm.installmentsText}
          />
        ) : null}
        {vm.termOption === "amortization" ? (
          <AmountInput
            currency="BRL"
            error={
              vm.termError ? t("financial.financing.form.errorTerm") : undefined
            }
            label={t("financial.financing.term.amortization")}
            onChange={vm.onTermAmortization}
            size="compact"
            testID={testIds.termAmortization}
            value={vm.termAmortizationCents}
          />
        ) : null}
        {vm.termOption === "amount" ? (
          <AmountInput
            currency="BRL"
            error={
              vm.termMinimumError && vm.termMinimumInstallment
                ? t("financial.financing.term.minimum", {
                    amount: formatMoney(vm.termMinimumInstallment - 1, tag),
                  })
                : vm.termError
                  ? t("financial.financing.form.errorTerm")
                  : undefined
            }
            label={t("financial.financing.term.amount")}
            onChange={vm.onInstallmentAmount}
            size="compact"
            testID={testIds.installmentAmount}
            value={vm.installmentAmountCents}
          />
        ) : null}
        <Text.Caption
          tone="secondary"
          value={t(
            vm.termOption === "amount"
              ? "financial.financing.actions.termHintAmount"
              : "financial.financing.actions.termHint",
            { count: financing?.remainingInstallments ?? 0 },
          )}
        />
      </>
    );
  }

  function renderRight() {
    return (
      <View>
        <Text.Heading value={t("financial.financing.actions.after")} />
        {vm.tab === "amortize" && vm.simulation ? (
          <>
            <Text.Caption
              tone="secondary"
              value={t("financial.financing.actions.afterBalance")}
            />
            <Text.Heading value={formatMoney(vm.simulation.balance, tag)} />
            <Text.Caption
              tone="secondary"
              value={t(
                fixedKinds && vm.mode === "REDUCE_INSTALLMENT"
                  ? "financial.financing.actions.afterFixed"
                  : "financial.financing.actions.afterInstallment",
              )}
            />
            <Text.Heading
              value={formatMoney(
                fixedKinds &&
                  vm.mode === "REDUCE_INSTALLMENT" &&
                  vm.simulation.installmentAmount
                  ? vm.simulation.installmentAmount
                  : vm.simulation.nextInstallment,
                tag,
              )}
            />
            <Text.Caption
              tone="secondary"
              value={t("financial.financing.actions.afterRemaining")}
            />
            <Text.Heading
              value={`${vm.simulation.installments}${vm.simulation.lastMonth ? ` · ${shortMonthText(vm.simulation.lastMonth, tag)}` : ""}`}
            />
            {vm.simulation.interestSaved > 0 ? (
              <Callout tone="accent">
                <Text.BodyStrong
                  tone="accent"
                  value={t("financial.financing.actions.afterSaving", {
                    amount: formatMoney(vm.simulation.interestSaved, tag),
                  })}
                />
              </Callout>
            ) : null}
          </>
        ) : null}
        {vm.effects.map((effect) => (
          <View key={effect.key}>
            <Text.Caption
              tone="secondary"
              value={t(`financial.financing.actions.${effect.key}`)}
            />
            <Text.Heading value={effectValue(effect)} />
            <Text.Caption
              tone="secondary"
              value={t("financial.financing.actions.afterWas", {
                value: wasText(effect.was),
              })}
            />
          </View>
        ))}
        {vm.interestDelta !== undefined && vm.interestDelta > 0 ? (
          <Callout tone="accent">
            <Text.BodyStrong
              tone="accent"
              value={t("financial.financing.actions.afterSaving", {
                amount: formatMoney(vm.interestDelta, tag),
              })}
            />
          </Callout>
        ) : null}
        {vm.interestDelta !== undefined && vm.interestDelta < 0 ? (
          <Callout tone="warning">
            <Text.BodyStrong
              tone="warning"
              value={t("financial.financing.actions.afterCost", {
                amount: formatMoney(-vm.interestDelta, tag),
              })}
            />
          </Callout>
        ) : null}
      </View>
    );
  }

  function renderBody() {
    if (vm.isLoading) {
      return <Skeleton.ListItem testID="financing-actions-skeleton" />;
    }
    if (vm.isPaidOff) {
      return (
        <ErrorState
          message={t("financial.financing.actions.paidOff")}
          onRetry={vm.onClose}
          retryLabel={t("common.actions.close")}
        />
      );
    }

    return (
      <>
        {fixedKinds && financing ? (
          <Text.Caption
            testID={testIds.fixedHeader}
            tone="secondary"
            value={t("financial.financing.actions.fixedHeader", {
              balance: formatMoney(financing.balance, tag),
              count: financing.remainingInstallments,
              installment: formatMoney(financing.installmentAmount ?? 0, tag),
            })}
          />
        ) : null}
        <SegmentedControl
          accessibilityLabel={t("financial.financing.actions.title", {
            name: financing?.name ?? "",
          })}
          onChange={vm.onTab}
          options={[
            {
              label: t("financial.financing.actions.tab.amortize"),
              testID: testIds.tab("amortize"),
              value: "amortize",
            },
            {
              label: t("financial.financing.actions.tab.adjust"),
              testID: testIds.tab("adjust"),
              value: "adjust",
            },
            {
              label: t("financial.financing.actions.changeInstallment"),
              testID: testIds.tab("term"),
              value: "term",
            },
          ]}
          value={vm.tab}
        />
        <FormColumns
          left={renderLeft()}
          right={renderRight()}
          testID={testIds.sheet}
        />
        {vm.errorKey ? (
          <Text.Body
            testID={testIds.error}
            tone="expense"
            value={t(vm.errorKey)}
          />
        ) : null}
      </>
    );
  }

  const submitKey = {
    adjust: "financial.financing.actions.submitAdjust",
    amortize: "financial.financing.actions.submitAmortize",
    term: "financial.financing.actions.submitTerm",
  } as const;

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      footer={
        <Button.Primary
          fullWidth
          label={t(submitKey[vm.tab])}
          loading={vm.isSaving}
          onPress={vm.onSubmit}
          size="lg"
          testID={testIds.submit}
        />
      }
      onClose={vm.onClose}
      presentation="inline"
      size="form"
      testID={testIds.sheet}
      title={t("financial.financing.actions.title", {
        name: financing?.name ?? "",
      })}
      visible
    >
      {renderBody()}
    </BottomSheet>
  );
}

export default Wide;

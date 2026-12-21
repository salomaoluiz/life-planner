import { View } from "react-native";

import {
  AdaptiveViewProps,
  AmountInput,
  BottomSheet,
  Button,
  Callout,
  ChipGroup,
  ErrorState,
  FormColumns,
  SegmentedControl,
  SelectField,
  Text,
  TextField,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import {
  formatMoney,
  formatRate,
  shortMonthText,
} from "@screens/Financial/Financing/models/financingFormat";
import { translateChoices } from "@screens/Financial/models/ownerOptions";

import { FinancingFormVM } from "../hooks";
import { MAX_NAME } from "../models/financingForm";
import testIds from "../testIds";

// Spec 167 section 8 and the "Novo financiamento" artboard: fields on the left, the SAC preview on the right
// (one column on mobile).
function Wide({ vm }: AdaptiveViewProps<FinancingFormVM>) {
  const { t } = useTranslation();
  const state = vm.state;
  const tag = vm.languageTag;

  function err(key?: Parameters<typeof t>[0]) {
    return key ? t(key) : undefined;
  }

  function renderBody() {
    if (vm.isNotFound) {
      return (
        <ErrorState
          message={t("financial.financing.detail.notFound")}
          onRetry={vm.onClose}
          retryLabel={t("common.actions.close")}
        />
      );
    }
    if (vm.isLoading || !state) {
      return <Skeleton.ListItem testID="financing-form-skeleton" />;
    }

    const equivalent =
      state.rateUnit === "YEAR"
        ? t("financial.financing.rate.equivalent", {
            rate: formatRate(vm.preview?.monthlyRate ?? 0, tag),
            unit: t("financial.financing.rate.perMonth"),
          })
        : t("financial.financing.rate.equivalent", {
            rate: formatRate(vm.preview?.equivalentRate ?? 0, tag),
            unit: t("financial.financing.rate.perYear"),
          });
    const feesTotal = state.fees.reduce(
      (total, fee) => total + fee.amountCents,
      0,
    );

    return (
      <FormColumns
        left={
          <>
            {vm.ownerChoices.length > 1 ? (
              <ChipGroup
                label={t("financial.financing.form.owner")}
                layout="wrap"
                mode="single"
                onChange={(value) =>
                  vm.patch({ accountId: "", categoryId: "", ownerId: value })
                }
                options={translateChoices(vm.ownerChoices, t)}
                testID={testIds.owner}
                value={state.ownerId}
              />
            ) : null}
            <TextField
              error={err(vm.errors.name)}
              label={t("financial.financing.form.name")}
              maxLength={MAX_NAME + 1}
              onChangeText={(name) => vm.patch({ name })}
              testID={testIds.name}
              value={state.name}
            />
            <AmountInput
              currency="BRL"
              error={err(vm.errors.principal)}
              label={t("financial.financing.form.balanceToday")}
              onChange={(principalCents) => vm.patch({ principalCents })}
              size="compact"
              testID={testIds.balance}
              value={state.principalCents}
            />
            <TextField
              error={err(vm.errors.month)}
              helper={t("financial.financing.form.firstInstallmentHint")}
              label={t("financial.financing.form.firstInstallment")}
              onChangeText={(startMonth) => vm.patch({ startMonth })}
              placeholder="YYYY-MM"
              testID={testIds.firstInstallment}
              value={state.startMonth}
            />
            <TextField
              error={err(vm.errors.rate)}
              helper={vm.preview ? equivalent : undefined}
              keyboardType="decimal-pad"
              label={t("financial.financing.form.interest")}
              onChangeText={(rateText) => vm.patch({ rateText })}
              testID={testIds.rate}
              value={state.rateText}
            />
            <SegmentedControl
              accessibilityLabel={t("financial.financing.form.interest")}
              onChange={(value) =>
                vm.patch({ rateUnit: value === "MONTH" ? "MONTH" : "YEAR" })
              }
              options={[
                {
                  label: t("financial.financing.rate.perMonth"),
                  value: "MONTH",
                },
                { label: t("financial.financing.rate.perYear"), value: "YEAR" },
              ]}
              testID={testIds.rateUnit}
              value={state.rateUnit}
            />
            <SegmentedControl
              accessibilityLabel={t("financial.financing.form.balanceToday")}
              onChange={(value) =>
                vm.patch({
                  termKind:
                    value === "amortization" ? "amortization" : "installments",
                })
              }
              options={[
                {
                  label: t("financial.financing.term.installments"),
                  value: "installments",
                },
                {
                  label: t("financial.financing.term.amortization"),
                  value: "amortization",
                },
              ]}
              testID={testIds.termKind}
              value={state.termKind}
            />
            {state.termKind === "installments" ? (
              <TextField
                error={err(vm.errors.term)}
                helper={
                  vm.preview
                    ? t("financial.financing.term.derivedAmortization", {
                        amount: formatMoney(
                          vm.preview.monthlyAmortization,
                          tag,
                        ),
                        month: shortMonthText(vm.preview.lastMonth, tag),
                      })
                    : undefined
                }
                keyboardType="number-pad"
                label={t("financial.financing.term.installments")}
                onChangeText={(installmentsText) =>
                  vm.patch({ installmentsText })
                }
                testID={testIds.installments}
                value={state.installmentsText}
              />
            ) : (
              <AmountInput
                currency="BRL"
                error={err(vm.errors.term)}
                label={t("financial.financing.term.amortization")}
                onChange={(amortizationCents) =>
                  vm.patch({ amortizationCents })
                }
                size="compact"
                testID={testIds.amortization}
                value={state.amortizationCents}
              />
            )}
            <View>
              <Text.BodyStrong value={t("financial.financing.fees")} />
              <Text.Caption
                tone="secondary"
                value={t(
                  pluralKey(
                    "financial.financing.form.feesCollapsed",
                    state.fees.length,
                  ),
                  {
                    amount: formatMoney(feesTotal, tag),
                    count: state.fees.length,
                  },
                )}
              />
            </View>
            {state.fees.map((fee, index) => (
              <View key={fee.key} testID={testIds.fee(index)}>
                <TextField
                  label={t("financial.financing.form.feeName")}
                  maxLength={40}
                  onChangeText={(name) => vm.onFeeName(fee.key, name)}
                  testID={testIds.feeName(index)}
                  value={fee.name}
                />
                <AmountInput
                  currency="BRL"
                  label={t("financial.financing.form.feeAmount")}
                  onChange={(amount) => vm.onFeeAmount(fee.key, amount)}
                  size="compact"
                  testID={testIds.feeAmount(index)}
                  value={fee.amountCents}
                />
                <Button.Ghost
                  inline
                  label={t("financial.financing.form.removeFee")}
                  onPress={() => vm.onRemoveFee(fee.key)}
                  tone="expense"
                />
              </View>
            ))}
            {state.fees.length < vm.maxFees ? (
              <Button.Ghost
                inline
                label={t("financial.financing.form.addFee")}
                onPress={vm.onAddFee}
                testID={testIds.addFee}
              />
            ) : null}
            <TextField
              error={err(vm.errors.day)}
              keyboardType="number-pad"
              label={t("financial.financing.form.day")}
              onChangeText={(paymentDayText) => vm.patch({ paymentDayText })}
              testID={testIds.day}
              value={state.paymentDayText}
            />
            <SelectField
              closeLabel={t("common.actions.close")}
              error={err(vm.errors.account)}
              label={t("financial.financing.form.account")}
              onChange={(accountId) => vm.patch({ accountId })}
              options={vm.accountOptions}
              placeholder={
                vm.accountOptions.length === 0
                  ? t("financial.financing.form.noAccounts")
                  : undefined
              }
              sheetTitle={t("financial.financing.form.account")}
              testID={testIds.account}
              value={state.accountId || undefined}
            />
            <SelectField
              closeLabel={t("common.actions.close")}
              error={err(vm.errors.category)}
              label={t("financial.financing.form.category")}
              onChange={(categoryId) => vm.patch({ categoryId })}
              options={vm.categoryOptions}
              placeholder={
                vm.categoryOptions.length === 0
                  ? t("financial.financing.form.noCategories")
                  : undefined
              }
              sheetTitle={t("financial.financing.form.category")}
              testID={testIds.category}
              value={state.categoryId || undefined}
            />
            {!vm.hasFinancingCategory ? (
              <Button.Ghost
                inline
                label={t("financial.financing.form.createCategory")}
                onPress={vm.onCreateCategory}
                testID={testIds.createCategory}
              />
            ) : null}
            <ChipGroup
              label={t("financial.financing.form.whenAmortizing")}
              layout="wrap"
              mode="single"
              onChange={(value) =>
                vm.patch({
                  mode:
                    value === "REDUCE_TERM"
                      ? "REDUCE_TERM"
                      : "REDUCE_INSTALLMENT",
                })
              }
              options={[
                {
                  label: t("financial.financing.mode.reduceInstallment"),
                  value: "REDUCE_INSTALLMENT",
                },
                {
                  label: t("financial.financing.mode.reduceTerm"),
                  value: "REDUCE_TERM",
                },
              ]}
              testID={testIds.mode}
              value={state.mode}
            />
            {vm.rewrites ? (
              <Callout tone="warning">
                <Text.Caption
                  tone="warning"
                  value={t("financial.financing.form.rewriteWarning")}
                />
              </Callout>
            ) : null}
            {vm.formErrorKey ? (
              <Text.Body
                testID={testIds.error}
                tone="expense"
                value={t(vm.formErrorKey)}
              />
            ) : null}
          </>
        }
        right={
          <View testID={testIds.preview}>
            <Text.Heading value={t("financial.financing.form.previewTitle")} />
            {vm.preview ? (
              <>
                <Text.Caption
                  tone="secondary"
                  value={t("financial.financing.form.first", {
                    month: shortMonthText(state.startMonth, tag),
                  })}
                />
                <Text.Heading
                  tone="expense"
                  value={formatMoney(vm.preview.firstInstallment, tag)}
                />
                <Text.Caption
                  tone="secondary"
                  value={t("financial.financing.form.last", {
                    month: shortMonthText(vm.preview.lastMonth, tag),
                  })}
                />
                <Text.Heading
                  tone="expense"
                  value={formatMoney(vm.preview.lastInstallment, tag)}
                />
                <Text.Caption
                  tone="secondary"
                  value={t("financial.financing.form.amortizationMonthly")}
                />
                <Text.Heading
                  value={formatMoney(vm.preview.monthlyAmortization, tag)}
                />
                <Text.Caption
                  tone="secondary"
                  value={t("financial.financing.form.interestToEnd")}
                />
                <Text.Heading
                  value={formatMoney(vm.preview.interestTotal, tag)}
                />
                {vm.preview.rows.map((row) => (
                  <Text.Caption
                    key={row.month}
                    value={`${shortMonthText(row.month, tag)} · ${formatMoney(row.installment, tag)} · ${formatMoney(row.interest, tag)} · ${formatMoney(row.balanceAfter, tag)}`}
                  />
                ))}
              </>
            ) : null}
            {!vm.preview && vm.previewLoading ? (
              <Skeleton.ListItem testID="financing-preview-skeleton" />
            ) : null}
            <Text.Caption
              tone="secondary"
              value={t("financial.financing.form.previewNote")}
            />
          </View>
        }
        testID={testIds.sheet}
      />
    );
  }

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      footer={
        <Button.Primary
          fullWidth
          label={t(
            vm.isEditing
              ? "financial.financing.form.saveChanges"
              : "financial.financing.form.save",
          )}
          loading={vm.isSaving}
          onPress={vm.onSave}
          size="lg"
          testID={testIds.save}
        />
      }
      onClose={vm.onClose}
      presentation="inline"
      size="form"
      testID={testIds.sheet}
      title={t(
        vm.isEditing
          ? "financial.financing.form.editTitle"
          : "financial.financing.form.newTitle",
      )}
      visible
      wideMaxWidth={960}
    >
      {renderBody()}
    </BottomSheet>
  );
}

export default Wide;

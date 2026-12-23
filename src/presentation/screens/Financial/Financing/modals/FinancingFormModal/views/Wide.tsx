import { useState } from "react";
import { View } from "react-native";

import {
  AdaptiveViewProps,
  AmountInput,
  BottomSheet,
  Button,
  Callout,
  CategoryTreeField,
  ChipGroup,
  ErrorState,
  FormColumns,
  SegmentedControl,
  SelectField,
  StatTile,
  Text,
  TextField,
  useTreePickerLabels,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import { useBreakpoint } from "@presentation/theme";
import {
  amountHint,
  formatMoney,
  formatRate,
  sacComparisonText,
  shortMonthText,
} from "@screens/Financial/Financing/models/financingFormat";
import { translateChoices } from "@screens/Financial/models/ownerOptions";

import { FinancingFormVM } from "../hooks";
import {
  FinancingFormState,
  FinancingFormTermKind,
  MAX_NAME,
} from "../models/financingForm";
import useStyles from "../styles";
import testIds from "../testIds";

// Spec 167 section 8 and the "Novo financiamento" artboard: fields on the left, the SAC preview on the right
// (one column on mobile).
function Wide({ vm }: AdaptiveViewProps<FinancingFormVM>) {
  const { t } = useTranslation();
  const { styles } = useStyles();
  const compact = useBreakpoint() === "compact";
  const categoryLabels = useTreePickerLabels("category");
  const [previewOpen, setPreviewOpen] = useState(false);
  const state = vm.state;
  const tag = vm.languageTag;

  function err(key?: Parameters<typeof t>[0]) {
    return key ? t(key) : undefined;
  }

  function renderTerm(state: FinancingFormState) {
    const termOptions: {
      label: string;
      testID: string;
      value: FinancingFormTermKind;
    }[] = [
      {
        label: t("financial.financing.term.installmentsShort"),
        testID: testIds.term("installments"),
        value: "installments",
      },
      {
        label: t("financial.financing.term.amortizationShort"),
        testID: testIds.term("amortization"),
        value: "amortization",
      },
      {
        label: t("financial.financing.term.amount"),
        testID: testIds.term("amount"),
        value: "amount",
      },
    ];
    const onKind = (value: string) =>
      vm.onTermKind(
        value === "amount" || value === "amortization" ? value : "installments",
      );

    return (
      <>
        {compact ? (
          <ChipGroup
            label={t("financial.financing.form.term")}
            layout="wrap"
            mode="single"
            onChange={onKind}
            options={termOptions}
            testID={testIds.termKind}
            value={state.termKind}
          />
        ) : (
          <SegmentedControl
            accessibilityLabel={t("financial.financing.form.term")}
            onChange={onKind}
            options={termOptions}
            testID={testIds.termKind}
            value={state.termKind}
          />
        )}
        {state.termKind === "installments" ? (
          <TextField
            error={err(vm.errors.term)}
            helper={
              vm.preview
                ? t("financial.financing.term.derivedAmortization", {
                    amount: formatMoney(vm.preview.monthlyAmortization, tag),
                    month: shortMonthText(vm.preview.lastMonth, tag),
                  })
                : undefined
            }
            keyboardType="number-pad"
            label={t("financial.financing.term.installments")}
            onChangeText={(installmentsText) => vm.patch({ installmentsText })}
            testID={testIds.installments}
            value={state.installmentsText}
          />
        ) : null}
        {state.termKind === "amortization" ? (
          <AmountInput
            currency="BRL"
            error={err(vm.errors.term)}
            label={t("financial.financing.term.amortization")}
            onChange={(amortizationCents) => vm.patch({ amortizationCents })}
            size="compact"
            testID={testIds.amortization}
            value={state.amortizationCents}
          />
        ) : null}
        {state.termKind === "amount" ? (
          <AmountInput
            currency="BRL"
            error={err(vm.errors.term) ?? minimumError()}
            helper={amountHelper()}
            label={t("financial.financing.term.amount")}
            onChange={(installmentAmountCents) =>
              vm.patch({ installmentAmountCents })
            }
            size="compact"
            testID={testIds.installmentAmount}
            value={state.installmentAmountCents}
          />
        ) : null}
      </>
    );
  }

  // Spec 171 FR 14: below the minimum the field turns red; the hint under it otherwise.
  function minimumError() {
    return vm.isBelowMinimum && vm.preview?.minimumInstallment
      ? t("financial.financing.term.minimum", {
          amount: formatMoney(vm.preview.minimumInstallment - 1, tag),
        })
      : undefined;
  }

  function amountHelper() {
    if (
      !vm.preview ||
      vm.isBelowMinimum ||
      vm.preview.termKind !== "FIXED_INSTALLMENT"
    ) {
      return undefined;
    }
    const hint = amountHint(vm.preview, tag);

    return t(hint.key, hint.params);
  }

  function renderPreview(state: FinancingFormState) {
    const preview = vm.preview;

    if (!preview) {
      return null;
    }
    if (
      state.termKind === "amount" &&
      preview.termKind === "FIXED_INSTALLMENT"
    ) {
      return renderFixedPreview(preview);
    }

    return renderSacPreview(preview, state);
  }

  function renderFixedPreview(
    preview: NonNullable<FinancingFormVM["preview"]>,
  ) {
    if (preview.belowMinimum) {
      return (
        <Callout testID={testIds.previewBelow} tone="expense">
          <Text.Caption
            tone="expense"
            value={t("financial.financing.form.belowMinimumExplain", {
              amount: formatMoney((preview.minimumInstallment ?? 1) - 1, tag),
            })}
          />
        </Callout>
      );
    }
    const comparison = sacComparisonText(preview, tag);
    const tiles = [
      {
        label: t("financial.financing.card.fixed"),
        value: formatMoney(preview.installmentAmount ?? 0, tag),
        wide: false,
      },
      {
        label: t("financial.financing.form.monthsLast"),
        value: `${preview.installments} · ${shortMonthText(preview.lastMonth, tag)}`,
        wide: false,
      },
      {
        label: t("financial.financing.form.lastInstallment"),
        value: formatMoney(preview.lastInstallment, tag),
        wide: false,
      },
      {
        label: t("financial.financing.form.interestToEnd"),
        value: formatMoney(preview.interestTotal, tag),
        wide: false,
      },
      {
        label: t("financial.financing.form.amortizationRange"),
        value: `${formatMoney(preview.amortizationFirst, tag)} → ${formatMoney(preview.amortizationNextToLast, tag)}`,
        wide: true,
      },
    ];

    return (
      <>
        <View style={styles.tiles}>
          {tiles.map((tile) => (
            <View
              key={tile.label}
              style={tile.wide ? styles.tileWide : styles.tile}
            >
              <StatTile label={tile.label} value={tile.value} />
            </View>
          ))}
        </View>
        {renderRows(preview, true)}
        {comparison ? (
          <Callout testID={testIds.sacComparison} tone="accent">
            <Text.Caption
              tone="accent"
              value={t(comparison.key, comparison.params)}
            />
          </Callout>
        ) : null}
      </>
    );
  }

  // Spec 171 FR 14: the first 4 and the last 2 rows (Mês, Parcela, Amortiz., Juros, Saldo).
  function renderRows(
    preview: NonNullable<FinancingFormVM["preview"]>,
    withAmortization: boolean,
  ) {
    const rows =
      preview.rows.length > 6
        ? [...preview.rows.slice(0, 4), ...preview.rows.slice(-2)]
        : preview.rows;

    return (
      <View>
        <View style={styles.previewRow}>
          {(
            [
              ["month", styles.previewRowMonth],
              ["installment", styles.previewRowCell],
              ...(withAmortization
                ? ([["amortization", styles.previewRowCell]] as const)
                : []),
              ["interest", styles.previewRowCell],
              ["balance", styles.previewRowCell],
            ] as const
          ).map(([column, style]) => (
            <View key={column} style={style}>
              <Text.Caption
                tone="secondary"
                value={t(`financial.financing.form.col.${column}`)}
              />
            </View>
          ))}
        </View>
        {rows.map((row) => (
          <View key={row.month} style={styles.previewRow}>
            <View style={styles.previewRowMonth}>
              <Text.Caption value={shortMonthText(row.month, tag)} />
            </View>
            <View style={styles.previewRowCell}>
              <Text.Caption value={formatMoney(row.installment, tag)} />
            </View>
            {withAmortization ? (
              <View style={styles.previewRowCell}>
                <Text.Caption value={formatMoney(row.amortization, tag)} />
              </View>
            ) : null}
            <View style={styles.previewRowCell}>
              <Text.Caption value={formatMoney(row.interest, tag)} />
            </View>
            <View style={styles.previewRowCell}>
              <Text.Caption value={formatMoney(row.balanceAfter, tag)} />
            </View>
          </View>
        ))}
      </View>
    );
  }

  function renderSacPreview(
    preview: NonNullable<FinancingFormVM["preview"]>,
    state: FinancingFormState,
  ) {
    return (
      <>
        <Text.Caption
          tone="secondary"
          value={t("financial.financing.form.first", {
            month: shortMonthText(state.startMonth, tag),
          })}
        />
        <Text.Heading
          tone="expense"
          value={formatMoney(preview.firstInstallment, tag)}
        />
        <Text.Caption
          tone="secondary"
          value={t("financial.financing.form.last", {
            month: shortMonthText(preview.lastMonth, tag),
          })}
        />
        <Text.Heading
          tone="expense"
          value={formatMoney(preview.lastInstallment, tag)}
        />
        <Text.Caption
          tone="secondary"
          value={t("financial.financing.form.amortizationMonthly")}
        />
        <Text.Heading value={formatMoney(preview.monthlyAmortization, tag)} />
        <Text.Caption
          tone="secondary"
          value={t("financial.financing.form.interestToEnd")}
        />
        <Text.Heading value={formatMoney(preview.interestTotal, tag)} />
        {renderRows(preview, false)}
      </>
    );
  }

  function previewSummary(state: FinancingFormState) {
    const preview = vm.preview;

    if (!preview) {
      return "";
    }
    if (preview.belowMinimum) {
      return t("financial.financing.form.previewFixed");
    }

    return state.termKind === "amount"
      ? `${formatMoney(preview.installmentAmount ?? 0, tag)} · ${preview.installments}`
      : formatMoney(preview.firstInstallment, tag);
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
            {renderTerm(state)}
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
            <CategoryTreeField
              archivedLabel={t("financial.accounts.archivedLabel")}
              closeOnCreate
              error={err(vm.errors.category)}
              initialQuery={vm.categorySearch}
              label={t("financial.financing.form.category")}
              labels={categoryLabels}
              mode="single"
              mostUsedIds={vm.mostUsedCategoryIds}
              nodes={vm.categoryNodes}
              onChange={(categoryId) =>
                vm.patch({ categoryId: categoryId ?? "" })
              }
              onCreate={vm.onCreateCategory}
              pickerTitle={t("financial.financing.form.category")}
              testID={testIds.category}
              value={state.categoryId || undefined}
            />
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
                  label: t(
                    state.termKind === "amount"
                      ? "financial.financing.mode.reduceInstallmentNew"
                      : "financial.financing.mode.reduceInstallment",
                  ),
                  value: "REDUCE_INSTALLMENT",
                },
                {
                  label: t(
                    state.termKind === "amount"
                      ? "financial.financing.mode.reduceTermKeep"
                      : "financial.financing.mode.reduceTerm",
                  ),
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
          <View style={styles.preview} testID={testIds.preview}>
            <View style={styles.previewHead}>
              <Text.Heading
                value={t(
                  state.termKind === "amount"
                    ? "financial.financing.form.previewFixed"
                    : "financial.financing.form.previewTitle",
                )}
              />
              {compact && vm.preview ? (
                <Button.Ghost
                  inline
                  label={t(
                    previewOpen
                      ? "financial.financing.form.previewLess"
                      : "financial.financing.form.previewToggle",
                  )}
                  onPress={() => setPreviewOpen((open) => !open)}
                  testID={testIds.previewToggle}
                />
              ) : null}
            </View>
            {compact && !previewOpen && vm.preview ? (
              <Text.Caption tone="secondary" value={previewSummary(state)} />
            ) : (
              renderPreview(state)
            )}
            {!vm.preview && vm.previewLoading ? (
              <Skeleton.ListItem testID="financing-preview-skeleton" />
            ) : null}
            {compact && !previewOpen ? null : (
              <Text.Caption
                tone="secondary"
                value={t(
                  state.termKind === "amount"
                    ? "financial.financing.form.previewNoteFixed"
                    : "financial.financing.form.previewNote",
                )}
              />
            )}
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

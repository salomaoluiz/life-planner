import { View } from "react-native";

import {
  AdaptiveViewProps,
  AmountInput,
  BottomSheet,
  Button,
  Callout,
  Card,
  Checkbox,
  DateField,
  RadioGroup,
  SegmentedControl,
  SelectField,
  Text,
  TextField,
  useDensity,
} from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import { toCurrencyCode } from "@domain/entities/financial/Currency";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import useStyles from "@screens/Travel/Modals/SplitShared/styles";
import travelTestIds from "@screens/Travel/testIds";

import { SettlementVM } from "../hooks";

const ids = travelTestIds.settle;

// Spec 160 section 8 ("Web · Registrar pagamento (modal 2 colunas)", "Celular · Acertos + registrar pagamento"): who paid,
// to whom, amount with currency and the rate line, date and note on the left; "In Finances" with its account or
// candidate and the effect on the balances on the right. A bottom sheet on a phone.
function Wide({ vm }: AdaptiveViewProps<SettlementVM>) {
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const { styles } = useStyles();
  const compact = useDensity().density === "compact";
  function money(cents: number): string {
    return formatAmount(cents, localeTag, "BRL");
  }
  const toOptions = vm.groupOptions.filter(
    (option) => option.value !== vm.fromKey,
  );
  const modeLabels = {
    CREATE: t("travel.settle.finance.create"),
    LINK: t("travel.settle.finance.link"),
    NONE: t("travel.settle.finance.none"),
  } as const;
  const modeHelp = {
    CREATE: t("travel.settle.finance.createHelp"),
    LINK: t("travel.settle.finance.linkHelp"),
    NONE: t("travel.settle.finance.noneHelp"),
  } as const;

  return (
    <BottomSheet
      closeLabel={t("travel.settle.record")}
      footer={
        <Button.Primary
          disabled={!vm.canSave}
          label={t("travel.settle.record")}
          loading={vm.saving}
          onPress={vm.onSave}
          testID={ids.modalSave}
        />
      }
      onClose={vm.onClose}
      presentation="inline"
      size="form"
      title={vm.isEditing ? t("travel.settle.edit") : t("travel.settle.record")}
      visible
    >
      <View style={compact ? styles.columnsCompact : styles.columns}>
        <View style={styles.column}>
          <SelectField
            closeLabel={t("travel.settle.from")}
            label={t("travel.settle.from")}
            onChange={vm.onFrom}
            options={vm.groupOptions}
            sheetTitle={t("travel.settle.from")}
            testID={ids.modalFrom}
            value={vm.fromKey}
          />
          <SelectField
            closeLabel={t("travel.settle.to")}
            label={t("travel.settle.to")}
            onChange={vm.onTo}
            options={toOptions}
            sheetTitle={t("travel.settle.to")}
            testID={ids.modalTo}
            value={vm.toKey}
          />
          {vm.effectiveMode === "LINK" ? null : (
            <>
              {vm.currencies.length > 1 && !vm.waived ? (
                <SegmentedControl
                  accessibilityLabel={t("travel.settle.currency")}
                  onChange={vm.onCurrency}
                  options={vm.currencies.map((code) => ({
                    label: code,
                    value: code,
                  }))}
                  testID={ids.modalCurrency}
                  value={vm.currency}
                />
              ) : null}
              <AmountInput
                currency={toCurrencyCode(vm.currency)}
                label={t("travel.settle.amount")}
                onChange={vm.onAmount}
                testID={ids.modalAmount}
                value={vm.amount}
              />
              {vm.currency === "BRL" ? null : (
                <View style={styles.group}>
                  <View style={styles.body}>
                    {vm.rate ? (
                      <Text.Caption
                        tone="secondary"
                        value={t("travel.settle.rate", {
                          currency: vm.currency,
                          date: vm.date,
                          rate: vm.manualRate ?? vm.rate.rate,
                          source: vm.manualRate ? "MANUAL" : vm.rate.source,
                        })}
                      />
                    ) : null}
                    {vm.rateMissing && !vm.manualRate ? (
                      <Text.Caption
                        tone="warning"
                        value={t("travel.split.guest.rateMissing")}
                      />
                    ) : null}
                  </View>
                  <Button.Ghost
                    inline
                    label={t("travel.split.guest.rateEdit")}
                    onPress={vm.onEditRate}
                    testID={ids.modalRateEdit}
                  />
                </View>
              )}
              {vm.editingRate || (vm.rateMissing && vm.currency !== "BRL") ? (
                <TextField
                  keyboardType="decimal-pad"
                  label={t("travel.split.guest.rateEdit")}
                  onChangeText={vm.onManualRate}
                  value={vm.manualRate ?? ""}
                />
              ) : null}
              <DateField
                label={t("travel.settle.date")}
                onChange={vm.onDate}
                testID={ids.modalDate}
                value={new Date(`${vm.date}T12:00:00`)}
              />
            </>
          )}
          <TextField
            label={t("travel.settle.note")}
            onChangeText={vm.onNote}
            testID={ids.modalNote}
            value={vm.note}
          />
          {vm.isEditing ? null : (
            <Checkbox
              checked={vm.waived}
              label={t("travel.settle.waived")}
              onChange={vm.onWaived}
              testID={ids.modalKindWaived}
            />
          )}
          <Text.Caption
            tone="secondary"
            value={t("travel.settle.suggestionNote")}
          />
        </View>
        <View style={styles.column}>
          <Text.Heading value={t("travel.settle.finance.title")} />
          <RadioGroup
            accessibilityLabel={t("travel.settle.finance.title")}
            onChange={vm.onMode}
            options={vm.modes.map((mode) => ({
              label: modeLabels[mode],
              value: mode,
            }))}
            testID={ids.modalFinance}
            value={vm.effectiveMode}
          />
          <Text.Caption tone="secondary" value={modeHelp[vm.effectiveMode]} />
          {vm.effectiveMode === "CREATE" && vm.accountOptions.length > 0 ? (
            <SelectField
              closeLabel={t("travel.settle.finance.account")}
              label={t("travel.settle.finance.account")}
              onChange={vm.onAccount}
              options={vm.accountOptions}
              sheetTitle={t("travel.settle.finance.account")}
              testID={ids.modalAccount}
              value={vm.accountId}
            />
          ) : null}
          {vm.effectiveMode === "CREATE" && vm.accountOptions.length === 0 ? (
            <Callout tone="warning">
              <Text.Body value={t("travel.settle.finance.noAccounts")} />
            </Callout>
          ) : null}
          {vm.effectiveMode === "LINK" && vm.candidates.length > 0 ? (
            <RadioGroup
              accessibilityLabel={t("travel.settle.finance.link")}
              onChange={vm.onCandidate}
              options={vm.candidates.map((candidate) => ({
                label: `${candidate.description} · ${candidate.date} · ${money(candidate.value)}`,
                value: candidate.id,
              }))}
              testID={ids.modalCandidate}
              value={vm.candidateId}
            />
          ) : null}
          {vm.effectiveMode === "LINK" && vm.candidates.length === 0 ? (
            <Text.Caption
              tone="secondary"
              value={
                vm.candidatesLoading
                  ? ""
                  : t("travel.settle.finance.noCandidates")
              }
            />
          ) : null}
          {vm.lines.length > 0 ? (
            <Card testID={ids.modalEffect}>
              <View style={styles.column}>
                <Text.BodyStrong value={t("travel.settle.effect")} />
                {vm.lines.map((line) => (
                  <View key={line.key} style={styles.group}>
                    <View style={styles.body}>
                      <Text.Caption value={vm.labelOf(line.key)} />
                    </View>
                    <Text.Caption
                      tone="secondary"
                      value={`${money(line.before)} → ${
                        line.after === 0
                          ? t("travel.settle.settled")
                          : money(line.after)
                      }`}
                    />
                  </View>
                ))}
                {vm.overpaid > 0 ? (
                  <Text.Caption
                    tone="warning"
                    value={t("travel.settle.overpaid", {
                      amount: money(vm.overpaid),
                      name: vm.labelOf(vm.fromKey),
                    })}
                  />
                ) : null}
              </View>
            </Card>
          ) : null}
          {vm.failed ? (
            <Callout role="alert" tone="expense">
              <Text.Body value={t("travel.settle.failed")} />
            </Callout>
          ) : null}
        </View>
      </View>
    </BottomSheet>
  );
}

export default Wide;

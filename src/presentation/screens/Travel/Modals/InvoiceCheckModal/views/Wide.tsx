import { View } from "react-native";

import {
  AdaptiveViewProps,
  AmountInput,
  BottomSheet,
  Button,
  Callout,
  Card,
  ConfirmDialog,
  FormColumns,
  SegmentedControl,
  Text,
  TextField,
} from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import Skeleton from "@components/Skeleton";
import { CurrencyCode } from "@domain/entities/financial/Currency";
import { useTranslation } from "@presentation/i18n";
import travelTestIds from "@screens/Travel/testIds";

import { InvoiceCheckVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.invoiceCheck;
const PERCENT = 100;

function monthName(month: string | undefined, languageTag: string): string {
  if (!month) {
    return "";
  }

  const [year, number] = month.split("-").map(Number);

  return new Intl.DateTimeFormat(languageTag, {
    month: "long",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, number - 1, 1)));
}

// Spec 163 section 8: left (modes, bank rate, one input per row, "Accept all"), right (IOF %, the live summary, the
// hint). Every value is shown as the server will answer; "Confirm N" sends the whole group.
function Wide({ vm }: AdaptiveViewProps<InvoiceCheckVM>) {
  const { t } = useTranslation();
  const { styles } = useStyles();

  function brl(cents: number): string {
    return formatAmount(cents, vm.languageTag, "BRL");
  }

  function original(amount: null | number, currency: null | string): string {
    return amount === null || !currency
      ? ""
      : formatAmount(amount, vm.languageTag, currency as CurrencyCode);
  }

  function renderRows() {
    return vm.rows.map((row) => (
      <View key={row.id} style={styles.row} testID={ids.row(row.id)}>
        <View style={styles.rowHead}>
          <Text.BodyStrong value={row.description} />
          <Text.Caption
            tone="secondary"
            value={t("travel.invoiceCheck.originalLine", {
              estimated: brl(row.value),
              original: original(row.originalAmount, row.originalCurrency),
            })}
          />
        </View>
        <AmountInput
          currency="BRL"
          disabled={row.invoicePaid || vm.mode === "RATE"}
          error={
            vm.failed.includes(row.id)
              ? t("travel.invoiceCheck.failed")
              : undefined
          }
          label={t("travel.invoiceCheck.rowLabel", {
            description: row.description,
          })}
          onChange={(cents) => vm.onRowChange(row.id, cents)}
          value={vm.bases[row.id] ?? row.value}
        />
        {row.invoicePaid ? (
          <Text.Caption
            tone="secondary"
            value={t("travel.invoiceCheck.paidRow")}
          />
        ) : null}
      </View>
    ));
  }

  function renderLeft() {
    return (
      <View style={styles.column}>
        <SegmentedControl
          accessibilityLabel={t("travel.invoiceCheck.title", {
            card: vm.group?.name ?? "",
            month: "",
          })}
          onChange={(value) => vm.onModeChange(value as "RATE" | "ROWS")}
          options={[
            { label: t("travel.invoiceCheck.modeRows"), value: "ROWS" },
            ...(vm.hasRate
              ? [{ label: t("travel.invoiceCheck.modeRate"), value: "RATE" }]
              : []),
          ]}
          testID={ids.mode}
          value={vm.mode}
        />
        {vm.mode === "RATE" ? (
          <TextField
            error={vm.rateInvalid ? t("travel.invoiceCheck.failed") : undefined}
            keyboardType="decimal-pad"
            label={t("travel.invoiceCheck.bankRate", {
              cur:
                vm.rows.find((row) => row.originalCurrency)?.originalCurrency ??
                "",
            })}
            onChangeText={vm.onRateChange}
            testID={ids.rate}
            value={vm.rate}
          />
        ) : null}
        {renderRows()}
        <Button.Ghost
          inline
          label={t("travel.invoiceCheck.acceptAll")}
          onPress={vm.onAcceptAllRequest}
          testID={ids.acceptAll}
        />
      </View>
    );
  }

  function renderRight() {
    const { totals } = vm;
    const percent = (totals.differenceBp / PERCENT).toFixed(1);

    return (
      <View style={styles.column}>
        <TextField
          error={vm.iofInvalid ? t("travel.invoiceCheck.failed") : undefined}
          helper={t("travel.invoiceCheck.iofHint")}
          keyboardType="decimal-pad"
          label={t("travel.invoiceCheck.iof")}
          onChangeText={vm.onIofChange}
          testID={ids.iof}
          value={vm.iofText}
        />
        <Card>
          <View style={styles.column}>
            <View style={styles.summaryRow}>
              <Text.Body value={t("travel.invoiceCheck.estimated")} />
              <Text.BodyStrong value={brl(totals.estimated)} />
            </View>
            <View style={styles.summaryRow}>
              <Text.Body value={t("travel.invoiceCheck.onInvoice")} />
              <Text.BodyStrong value={brl(totals.base)} />
            </View>
            <View style={styles.summaryRow}>
              <Text.Body value={t("travel.invoiceCheck.iofLine")} />
              <Text.BodyStrong value={brl(totals.iof)} />
            </View>
            <View style={styles.summaryRow} testID={ids.real}>
              <Text.Body value={t("travel.invoiceCheck.real")} />
              <Text.Heading value={brl(totals.real)} />
            </View>
            <View style={styles.summaryRow}>
              <Text.Body value={t("travel.invoiceCheck.difference")} />
              <Text.BodyStrong
                tone={totals.difference > 0 ? "warning" : "secondary"}
                value={`${brl(totals.difference)} (${percent}%)`}
              />
            </View>
            {totals.effectiveRate ? (
              <View style={styles.summaryRow}>
                <Text.Body value={t("travel.invoiceCheck.effectiveRate")} />
                <Text.BodyStrong
                  value={`R$ ${totals.effectiveRate.slice(0, 4)}`}
                />
              </View>
            ) : null}
          </View>
        </Card>
        <Callout tone="neutral">
          <Text.Caption value={t("travel.invoiceCheck.compareHint")} />
        </Callout>
        {vm.paidCount > 0 ? (
          <Text.Caption
            tone="secondary"
            value={t("travel.invoiceCheck.paidLine")}
          />
        ) : null}
      </View>
    );
  }

  function renderBody() {
    if (vm.isLoading) {
      return <Skeleton.Card />;
    }

    return (
      <FormColumns
        left={renderLeft()}
        leftFlex={3}
        right={renderRight()}
        rightFlex={2}
      />
    );
  }

  return (
    <BottomSheet
      closeLabel={t("travel.invoiceCheck.close")}
      footer={
        <Button.Primary
          disabled={vm.isLoading || !vm.canConfirm}
          fullWidth
          label={t("travel.invoiceCheck.confirm", { count: vm.confirmCount })}
          loading={vm.isSaving}
          onPress={vm.onConfirm}
          size="lg"
          testID={ids.confirm}
        />
      }
      footerSecondary={
        <Button.Secondary
          fullWidth
          label={t("travel.currency.cancel")}
          onPress={vm.onClose}
          size="lg"
        />
      }
      onClose={vm.onClose}
      presentation="inline"
      size="wizard"
      testID={ids.modal}
      title={t("travel.invoiceCheck.title", {
        card: vm.group?.name ?? "",
        month: monthName(vm.group?.invoiceMonth, vm.languageTag),
      })}
      visible
    >
      {renderBody()}
      {vm.saveFailed ? (
        <Text.Caption
          testID={ids.error}
          tone="expense"
          value={t("travel.currency.errors.generic")}
        />
      ) : null}
      <ConfirmDialog
        cancelLabel={t("travel.currency.cancel")}
        closeLabel={t("travel.invoiceCheck.close")}
        confirmLabel={t("travel.invoiceCheck.acceptAll")}
        loading={vm.isSaving}
        message={t("travel.invoiceCheck.acceptAllConfirm")}
        onCancel={vm.onAcceptAllCancel}
        onConfirm={vm.onAcceptAllConfirm}
        title={t("travel.invoiceCheck.acceptAll")}
        visible={vm.acceptConfirming}
      />
    </BottomSheet>
  );
}

export default Wide;

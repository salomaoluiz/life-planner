import { View } from "react-native";

import {
  AdaptiveViewProps,
  AmountInput,
  AmountText,
  BottomSheet,
  Button,
  Callout,
  Card,
  ConfirmDialog,
  DateField,
  FormColumns,
  SegmentedControl,
  SelectField,
  Text,
  TextField,
} from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import Skeleton from "@components/Skeleton";
import { CurrencyCode } from "@domain/entities/financial/Currency";
import { useTranslation } from "@presentation/i18n";
import { toPickerDate } from "@screens/Travel/models/tripDates";
import travelTestIds from "@screens/Travel/testIds";

import { TripCurrencyVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.currency;

const TITLES = {
  buy: "travel.currency.buy.title",
  count: "travel.currency.count.title",
  exchange: "travel.currency.exchangeBack.title",
  plan: "travel.currency.plan.set",
  wallet: "travel.currency.wallet.createTitle",
  walletMark: "travel.currency.wallet.markTitle",
} as const;
const SAVE_LABELS = {
  buy: "travel.currency.buy.save",
  count: "travel.currency.count.save",
  exchange: "travel.currency.exchangeBack.save",
  plan: "travel.currency.plan.save",
  wallet: "travel.currency.wallet.save",
  walletMark: "common.actions.close",
} as const;
const SAVE_IDS = {
  buy: ids.buySave,
  count: ids.countSave,
  exchange: ids.exchangeBackSave,
  plan: ids.planSave,
  wallet: ids.walletCreateSave,
  walletMark: ids.walletMark,
} as const;

// Spec 162 section 8 ("Comprar moeda", "Conferir dinheiro"): the buy and exchange back forms are two columns (the
// fields and the hint on the left, the preview and the plan box on the right), the others one compact column.
function Wide({ vm }: AdaptiveViewProps<TripCurrencyVM>) {
  const { t } = useTranslation();
  const { styles } = useStyles();
  const code = vm.currency as CurrencyCode;

  function brl(cents: number): string {
    return formatAmount(cents, vm.languageTag, "BRL");
  }
  function foreign(minor: number): string {
    return formatAmount(minor, vm.languageTag, code);
  }
  function rate(value: null | number): string {
    return value === null ? "—" : brl(Math.round(value * 100));
  }
  function accountOptions() {
    return vm.brlAccounts.map((account) => ({
      description: formatAmount(account.balance, vm.languageTag, "BRL"),
      label: account.name,
      value: account.id,
    }));
  }
  function walletOptions() {
    return vm.wallets.map((wallet) => ({
      label: wallet.name,
      value: wallet.accountId,
    }));
  }

  function renderWalletChoice() {
    return (
      <SegmentedControl
        accessibilityLabel={t("travel.currency.wallets")}
        onChange={vm.onWalletChange}
        options={walletOptions()}
        testID={ids.buyWallet}
        value={vm.walletId}
      />
    );
  }

  function renderBuy() {
    return (
      <View style={styles.column}>
        <SelectField
          closeLabel={t("common.actions.close")}
          label={t("travel.currency.buy.from")}
          onChange={vm.onFromChange}
          options={accountOptions()}
          sheetTitle={t("travel.currency.buy.from")}
          testID={ids.buyFrom}
          value={vm.fromId}
        />
        <Text.Caption
          tone="secondary"
          value={t("travel.currency.buy.wallet", { currency: vm.currency })}
        />
        {renderWalletChoice()}
        <View style={styles.fields}>
          <View style={styles.field}>
            <AmountInput
              currency="BRL"
              label={t("travel.currency.buy.paid")}
              onChange={vm.onPaidChange}
              testID={ids.buyPaid}
              value={vm.paid}
            />
          </View>
          <View style={styles.field}>
            <AmountInput
              currency={code}
              label={t("travel.currency.buy.received", {
                currency: vm.currency,
              })}
              onChange={vm.onReceivedChange}
              testID={ids.buyReceived}
              value={vm.received}
            />
          </View>
        </View>
        <View style={styles.fields}>
          <View style={styles.field}>
            <AmountInput
              currency="BRL"
              label={t("travel.currency.buy.fee")}
              onChange={vm.onFeeChange}
              size="compact"
              testID={ids.buyFee}
              value={vm.fee}
            />
          </View>
          <View style={styles.field}>
            <DateField
              label={t("travel.currency.date")}
              onChange={vm.onDateChange}
              value={toPickerDate(vm.date)}
            />
          </View>
        </View>
        <Text.Caption tone="secondary" value={t("travel.currency.buy.hint")} />
      </View>
    );
  }

  function renderBuyPreview() {
    const preview = vm.preview;

    if (!preview) {
      return null;
    }

    return (
      <View style={styles.column}>
        <Text.Overline value={t("travel.currency.buy.rate")} />
        <Card>
          <View style={styles.preview}>
            <View style={styles.previewRow}>
              <Text.Body value={t("travel.currency.buy.rate")} />
              <Text.BodyStrong value={rate(preview.rate)} />
            </View>
            <View style={styles.previewRow}>
              <Text.Body value={t("travel.currency.buy.today")} />
              <Text.Body
                value={
                  vm.view?.todayRate
                    ? rate(Number(vm.view.todayRate))
                    : t("travel.currency.noRate")
                }
              />
            </View>
            <View style={styles.previewRow}>
              <Text.Body value={t("travel.currency.buy.walletAverage")} />
              <Text.Body
                value={`${rate(preview.walletBefore)} → ${rate(preview.walletAfter)}`}
              />
            </View>
            <View style={styles.previewRow}>
              <Text.Body value={t("travel.currency.buy.tripAverage")} />
              <Text.Body
                value={`${rate(preview.tripBefore)} → ${rate(preview.tripAfter)}`}
              />
            </View>
          </View>
        </Card>
        {preview.leftAfter !== null && preview.perMonthAfter !== null ? (
          <Card accent>
            <Text.BodyStrong
              value={t("travel.currency.buy.leftAfter", {
                amount: foreign(preview.leftAfter),
                perMonth: foreign(preview.perMonthAfter),
              })}
            />
          </Card>
        ) : null}
        {preview.versusToday !== null ? (
          <Text.Caption
            tone="secondary"
            value={t(
              preview.versusToday <= 0
                ? "travel.currency.belowToday"
                : "travel.currency.aboveToday",
              {
                percent: Math.abs(preview.versusToday),
                rate: vm.view?.todayRate ? rate(Number(vm.view.todayRate)) : "",
              },
            )}
          />
        ) : null}
      </View>
    );
  }

  function renderExchange() {
    return (
      <View style={styles.column}>
        <Text.Caption tone="secondary" value={t("travel.currency.wallets")} />
        {renderWalletChoice()}
        <View style={styles.fields}>
          <View style={styles.field}>
            <AmountInput
              currency={code}
              label={t("travel.currency.exchangeBack.amountOut", {
                currency: vm.currency,
              })}
              onChange={vm.onPaidChange}
              testID={ids.buyPaid}
              value={vm.paid > 0 ? vm.paid : (vm.wallet?.balance ?? 0)}
            />
          </View>
          <View style={styles.field}>
            <AmountInput
              currency="BRL"
              label={t("travel.currency.exchangeBack.received")}
              onChange={vm.onReceivedChange}
              testID={ids.buyReceived}
              value={vm.received}
            />
          </View>
        </View>
        <SelectField
          closeLabel={t("common.actions.close")}
          label={t("travel.currency.exchangeBack.to")}
          onChange={vm.onToChange}
          options={accountOptions()}
          sheetTitle={t("travel.currency.exchangeBack.to")}
          testID={ids.buyFrom}
          value={vm.toId}
        />
        <View style={styles.fields}>
          <View style={styles.field}>
            <AmountInput
              currency="BRL"
              label={t("travel.currency.exchangeBack.fee")}
              onChange={vm.onFeeChange}
              size="compact"
              testID={ids.buyFee}
              value={vm.fee}
            />
          </View>
          <View style={styles.field}>
            <DateField
              label={t("travel.currency.date")}
              onChange={vm.onDateChange}
              value={toPickerDate(vm.date)}
            />
          </View>
        </View>
      </View>
    );
  }

  function renderPlan() {
    return (
      <View style={styles.column}>
        <AmountInput
          currency={code}
          label={t("travel.currency.plan.amount", { currency: vm.currency })}
          onChange={vm.onTargetChange}
          testID={ids.planAmount}
          value={vm.planTarget}
        />
        <TextField
          keyboardType="decimal-pad"
          label={t("travel.currency.alert.field", { currency: vm.currency })}
          onChangeText={vm.onAlertChange}
          testID={ids.planAlert}
          value={vm.alertRate}
        />
        {vm.hasPlan ? (
          <Button.Destructive
            inline
            label={t("travel.currency.plan.delete")}
            onPress={vm.onDeleteRequest}
            testID={ids.planDelete}
          />
        ) : null}
      </View>
    );
  }

  function renderWalletCreate() {
    return (
      <View style={styles.column}>
        <TextField
          label={t("travel.currency.wallet.name")}
          onChangeText={vm.onNameChange}
          testID={ids.walletName}
          value={vm.name}
        />
        {vm.isFamilyTrip ? (
          <SegmentedControl
            accessibilityLabel={t("travel.currency.wallet.owner")}
            onChange={(value) => vm.onOwnerChange(value as "FAMILY" | "USER")}
            options={[
              { label: t("travel.currency.wallet.ownerUser"), value: "USER" },
              {
                label: t("travel.currency.wallet.ownerFamily"),
                value: "FAMILY",
              },
            ]}
            value={vm.owner}
          />
        ) : null}
      </View>
    );
  }

  function renderWalletMark() {
    return (
      <View style={styles.column}>
        <TextField
          keyboardType="decimal-pad"
          label={t("travel.currency.wallet.openingRate")}
          onChangeText={vm.onOpeningChange}
          value={vm.openingText}
        />
        {vm.candidates.length === 0 ? (
          <Text.Caption
            tone="secondary"
            value={t("travel.currency.wallet.noCandidates", {
              currency: vm.currency,
            })}
          />
        ) : null}
        {vm.candidates.map((candidate) => (
          <View key={candidate.id} style={styles.previewRow}>
            <View>
              <Text.BodyStrong value={candidate.name} />
              <Text.Caption
                tone="secondary"
                value={
                  candidate.receivedTripPurchase
                    ? t("travel.currency.wallet.received")
                    : candidate.type
                }
              />
            </View>
            <Button.Secondary
              label={t("travel.currency.wallet.mark")}
              onPress={() => vm.onMarkCandidate(candidate.id)}
              testID={ids.walletCandidate(candidate.id)}
            />
          </View>
        ))}
      </View>
    );
  }

  function renderCount() {
    return (
      <View style={styles.column}>
        <Text.Body
          value={t("travel.currency.count.appSays", {
            amount: foreign(vm.balance),
            wallet: vm.wallet?.name ?? "",
          })}
        />
        <AmountInput
          currency={code}
          label={t("travel.currency.count.counted", { currency: vm.currency })}
          onChange={vm.onCountedChange}
          testID={ids.countCounted}
          value={vm.counted}
        />
        <SelectField
          closeLabel={t("common.actions.close")}
          label={t("travel.currency.count.category")}
          onChange={vm.onCategoryChange}
          options={vm.categories.map((category) => ({
            label: category.name,
            value: category.id,
          }))}
          sheetTitle={t("travel.currency.count.category")}
          testID={ids.countCategory}
          value={vm.categoryId}
        />
        {vm.difference > 0 ? (
          <Callout tone="neutral">
            <View style={styles.preview}>
              <AmountText
                currency={code}
                size="heading"
                value={vm.difference}
              />
              <Text.Caption
                tone="secondary"
                value={t("travel.currency.count.becomes")}
              />
            </View>
          </Callout>
        ) : (
          <Text.Caption
            tone="secondary"
            value={t("travel.currency.count.noDifference")}
          />
        )}
      </View>
    );
  }

  function renderBody() {
    if (vm.isLoading) {
      return <Skeleton.Card />;
    }
    if (vm.mode === "buy" || vm.mode === "exchange") {
      return (
        <FormColumns
          left={vm.mode === "buy" ? renderBuy() : renderExchange()}
          leftFlex={1}
          right={vm.mode === "buy" ? renderBuyPreview() : null}
          rightFlex={1}
        />
      );
    }
    if (vm.mode === "plan") {
      return renderPlan();
    }
    if (vm.mode === "wallet") {
      return renderWalletCreate();
    }
    if (vm.mode === "walletMark") {
      return renderWalletMark();
    }

    return renderCount();
  }

  const mode = vm.mode;

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      footer={
        <Button.Primary
          disabled={vm.isLoading}
          fullWidth
          label={t(SAVE_LABELS[mode])}
          loading={vm.isSaving}
          onPress={mode === "walletMark" ? vm.onClose : vm.onSave}
          size="lg"
          testID={SAVE_IDS[mode]}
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
      size={mode === "buy" || mode === "exchange" ? "wizard" : "form"}
      subtitle={vm.tripName}
      title={t(TITLES[mode])}
      visible
    >
      {renderBody()}
      {vm.errorKey ? (
        <Text.Caption
          testID={ids.modalError}
          tone="expense"
          value={t(vm.errorKey)}
        />
      ) : null}
      {vm.failureKey ? (
        <Text.Caption
          testID={ids.modalError}
          tone="expense"
          value={t(vm.failureKey)}
        />
      ) : null}
      <ConfirmDialog
        cancelLabel={t("travel.currency.cancel")}
        closeLabel={t("common.actions.close")}
        confirmLabel={t("travel.currency.plan.delete")}
        loading={vm.isSaving}
        message={t("travel.currency.plan.delete")}
        onCancel={vm.onDeleteCancel}
        onConfirm={vm.onDeleteConfirm}
        title={t("travel.currency.plan.delete")}
        visible={vm.confirmingDelete}
      />
    </BottomSheet>
  );
}

export default Wide;

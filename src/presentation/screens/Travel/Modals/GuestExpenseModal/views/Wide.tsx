import { View } from "react-native";

import {
  AdaptiveViewProps,
  AmountInput,
  BottomSheet,
  Button,
  Callout,
  Checkbox,
  DateField,
  SegmentedControl,
  SelectField,
  Text,
  TextField,
  useDensity,
} from "@components";
import { toCurrencyCode } from "@domain/entities/financial/Currency";
import { useTranslation } from "@presentation/i18n";
import useStyles from "@screens/Travel/Modals/SplitShared/styles";
import travelTestIds from "@screens/Travel/testIds";

import { GuestExpenseVM } from "../hooks";

const ids = travelTestIds.split;

// Spec 159 section 8 ("Web · Gasto pago por outra pessoa (modal 2 colunas)"): description, payer, amount with currency,
// the rate line, the date on the left; who shares it on the right. It creates nothing in Finances.
function Wide({ vm }: AdaptiveViewProps<GuestExpenseVM>) {
  const { t } = useTranslation();
  const { styles } = useStyles();
  const compact = useDensity().density === "compact";

  return (
    <BottomSheet
      closeLabel={t("travel.split.guest.new")}
      footer={
        <Button.Primary
          disabled={!vm.canSave}
          label={t("travel.split.guest.save")}
          loading={vm.saving}
          onPress={vm.onSave}
          testID={ids.guestSave}
        />
      }
      footerSecondary={
        vm.isEditing ? (
          <Button.Destructive
            label={t("travel.split.guest.delete")}
            onPress={vm.onDelete}
            testID={ids.guestDelete}
          />
        ) : undefined
      }
      onClose={vm.onClose}
      presentation="inline"
      size="form"
      subtitle={t("travel.split.guest.note")}
      title={
        vm.isEditing
          ? t("travel.split.guest.edit")
          : t("travel.split.guest.new")
      }
      visible
    >
      <View style={compact ? styles.columnsCompact : styles.columns}>
        <View style={styles.column}>
          <TextField
            label={t("travel.split.guest.description")}
            onChangeText={vm.onDescription}
            testID={ids.guestDescription}
            value={vm.description}
          />
          <SelectField
            closeLabel={t("travel.split.guest.payer")}
            label={t("travel.split.guest.payer")}
            onChange={vm.onPayer}
            options={vm.guests.map((guest) => ({
              label: guest.name,
              value: guest.id,
            }))}
            sheetTitle={t("travel.split.guest.payer")}
            testID={ids.guestPayer}
            value={vm.payerId}
          />
          {vm.currencies.length > 1 ? (
            <SegmentedControl
              accessibilityLabel={t("travel.split.guest.currency")}
              onChange={vm.onCurrency}
              options={vm.currencies.map((code) => ({
                label: code,
                value: code,
              }))}
              testID={ids.guestCurrency}
              value={vm.currency}
            />
          ) : null}
          <AmountInput
            currency={toCurrencyCode(vm.currency)}
            label={t("travel.split.guest.amount")}
            onChange={vm.onAmount}
            testID={ids.guestAmount}
            value={vm.amount}
          />
          {vm.currency === "BRL" ? null : (
            <View style={styles.group}>
              <View style={styles.body}>
                {vm.rate ? (
                  <Text.Caption
                    tone="secondary"
                    value={t("travel.split.guest.rate", {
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
                testID={ids.guestRateEdit}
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
            label={t("travel.split.guest.date")}
            onChange={vm.onDate}
            value={new Date(`${vm.date}T12:00:00`)}
          />
        </View>
        <View style={styles.column}>
          <Text.Heading value={t("travel.split.share.participants")} />
          {vm.travelers.map((traveler) => (
            <Checkbox
              checked={vm.checked.includes(traveler.id)}
              key={traveler.id}
              label={traveler.name}
              onChange={() => vm.onToggle(traveler.id)}
              testID={ids.sharePerson(traveler.id)}
            />
          ))}
          {vm.failed ? (
            <Callout role="alert" tone="expense">
              <Text.Body value={t("travel.split.unavailable")} />
            </Callout>
          ) : null}
        </View>
      </View>
    </BottomSheet>
  );
}

export default Wide;

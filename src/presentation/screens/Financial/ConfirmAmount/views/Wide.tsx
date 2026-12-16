import { View } from "react-native";

import {
  AdaptiveViewProps,
  AmountInput,
  BottomSheet,
  Button,
  Card,
  FormColumns,
  HelperText,
  Text,
  TextField,
} from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import { DEFAULT_CURRENCY } from "@domain/entities/financial/Currency";
import { useLocaleTag, useTranslation } from "@presentation/i18n";

import { ConfirmAmountVM } from "../hooks";
import useStyles from "../styles";
import confirmAmountTestIds from "../testIds";

// Spec 145 rule 18: "Confirm real amount". Two columns on wide screens (how it was entered | the real amount and the
// difference), a bottom sheet on mobile.
function Wide({ vm }: AdaptiveViewProps<ConfirmAmountVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const original = formatAmount(
    vm.originalAmount,
    localeTag,
    vm.originalCurrency,
  );
  const sign = vm.difference.cents > 0 ? "+" : "";

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      footer={
        <Button.Primary
          fullWidth
          label={t("financial.confirmAmount.confirm")}
          loading={vm.isSaving}
          onPress={vm.onConfirm}
          size="lg"
          testID={confirmAmountTestIds.confirm}
        />
      }
      footerSecondary={
        <Button.Secondary
          fullWidth
          label={t("financial.confirmAmount.cancel")}
          onPress={vm.onClose}
          size="lg"
        />
      }
      onClose={vm.onClose}
      presentation="inline"
      size="form"
      subtitle={vm.description}
      testID={confirmAmountTestIds.sheet}
      title={t("financial.confirmAmount.title")}
      visible
    >
      <View style={styles.form}>
        <FormColumns
          left={
            <>
              <Text.Caption
                tone="secondary"
                value={t("financial.confirmAmount.entered")}
              />
              <Card testID={confirmAmountTestIds.entered} variant="dashed">
                <View style={styles.line}>
                  <Text.Body
                    tone="secondary"
                    value={t("financial.confirmAmount.originalAmount")}
                  />
                  <Text.BodyStrong value={original} />
                </View>
                <View style={styles.line}>
                  <Text.Body
                    tone="secondary"
                    value={t("financial.confirmAmount.rateUsed")}
                  />
                  <Text.BodyStrong value={vm.rate} />
                </View>
                <View style={styles.line}>
                  <Text.Body
                    tone="secondary"
                    value={t("financial.confirmAmount.estimatedBrl")}
                  />
                  <Text.BodyStrong
                    value={formatAmount(
                      vm.estimatedCents,
                      localeTag,
                      DEFAULT_CURRENCY,
                    )}
                  />
                </View>
              </Card>
            </>
          }
          right={
            <>
              <AmountInput
                currency={DEFAULT_CURRENCY}
                error={vm.amountError ? t(vm.amountError) : undefined}
                label={t("financial.confirmAmount.real")}
                onChange={vm.onAmountChange}
                testID={confirmAmountTestIds.amount}
                tone="expense"
                value={vm.amountCents}
              />
              <TextField
                error={
                  vm.iofInvalid
                    ? t("financial.confirmAmount.errors.amount")
                    : undefined
                }
                keyboardType="decimal-pad"
                label={t("travel.invoiceCheck.iof")}
                onChangeText={vm.onIofChange}
                testID={confirmAmountTestIds.iof}
                value={vm.iofText}
              />
              {vm.iof > 0 ? (
                <Text.Caption
                  tone="secondary"
                  value={t("financial.confirmAmount.iofLine", {
                    iof: formatAmount(vm.iof, localeTag, DEFAULT_CURRENCY),
                    real: formatAmount(vm.real, localeTag, DEFAULT_CURRENCY),
                  })}
                />
              ) : null}
              <Text.Caption
                tone="secondary"
                value={t("financial.confirmAmount.hint")}
              />
              {vm.difference.cents !== 0 ? (
                <Card testID={confirmAmountTestIds.difference} variant="dashed">
                  <View style={styles.line}>
                    <Text.BodyStrong
                      value={t("financial.confirmAmount.difference")}
                    />
                    <Text.BodyStrong
                      value={`${sign}${formatAmount(
                        vm.difference.cents,
                        localeTag,
                        DEFAULT_CURRENCY,
                      )} (${vm.difference.percent}%)`}
                    />
                  </View>
                  {vm.effectiveRate ? (
                    <Text.Caption
                      testID={confirmAmountTestIds.effectiveRate}
                      tone="secondary"
                      value={t("financial.confirmAmount.effectiveRate", {
                        currency: vm.originalCurrency,
                        rate: vm.effectiveRate,
                      })}
                    />
                  ) : null}
                </Card>
              ) : null}
            </>
          }
          testID={confirmAmountTestIds.sheet}
        />
        <Text.Caption
          tone="secondary"
          value={t("financial.confirmAmount.keepsOriginal", {
            amount: original,
          })}
        />
        {vm.formErrorKey ? (
          <HelperText
            label={t(vm.formErrorKey)}
            testID={confirmAmountTestIds.formError}
            type="error"
            visible
          />
        ) : null}
      </View>
    </BottomSheet>
  );
}

export default Wide;

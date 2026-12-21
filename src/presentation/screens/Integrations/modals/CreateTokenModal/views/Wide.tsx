import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  FormColumns,
  SegmentedControl,
  SelectField,
  Text,
  TextField,
} from "@components";
import {
  ApiTokenExpiryIn,
  ApiTokenScope,
} from "@domain/entities/apiToken/ApiTokenEntity";
import { useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import { translateChoices } from "@screens/Financial/models/ownerOptions";
import { NO_DESTINATION } from "@screens/Integrations/models/destination";

import HelpPanel from "../components/HelpPanel";
import { CreateTokenVM } from "../hooks";
import useStyles from "../styles";
import createTokenTestIds from "../testIds";

const EXPIRY_LABEL_KEYS: Record<ApiTokenExpiryIn, TranslationKeys> = {
  [ApiTokenExpiryIn.DAYS_90]:
    "configurations.integrations.expiryOption.DAYS_90",
  [ApiTokenExpiryIn.NEVER]: "configurations.integrations.expiryOption.NEVER",
  [ApiTokenExpiryIn.YEAR_1]: "configurations.integrations.expiryOption.YEAR_1",
};

const SCOPE_LABEL_KEYS: Record<ApiTokenScope, TranslationKeys> = {
  [ApiTokenScope.FINANCE_INBOX_CREATE]:
    "configurations.integrations.scope.FINANCE_INBOX_CREATE",
};

// Spec 165 F5 / modal layout rule: ≈820 px, two columns on web/tablet (fields left, "How to use it" right) and
// one bottom sheet on the phone.
function Wide({ vm }: AdaptiveViewProps<CreateTokenVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  return (
    <BottomSheet
      closeLabel={t("configurations.integrations.close")}
      footer={
        <Button.Primary
          disabled={!vm.canSubmit}
          fullWidth
          label={t("configurations.integrations.create")}
          loading={vm.isSaving}
          onPress={vm.onSubmit}
          size="lg"
          testID={createTokenTestIds.submit}
        />
      }
      footerSecondary={
        <Button.Secondary
          fullWidth
          label={t("configurations.integrations.cancel")}
          onPress={vm.onClose}
          size="lg"
          testID={createTokenTestIds.cancel}
        />
      }
      onClose={vm.onClose}
      presentation="inline"
      size="form"
      testID={createTokenTestIds.sheet}
      title={t("configurations.integrations.create")}
      visible
      wideMaxWidth={820}
    >
      <View style={styles.form}>
        <FormColumns
          compactGap="lg"
          left={
            <>
              <TextField
                error={vm.nameErrorKey ? t(vm.nameErrorKey) : undefined}
                label={t("configurations.integrations.name")}
                maxLength={60}
                onChangeText={vm.onNameChange}
                testID={createTokenTestIds.name}
                value={vm.name}
              />
              <SelectField
                closeLabel={t("configurations.integrations.close")}
                disabled
                helper={t("configurations.integrations.help.scopeNote")}
                label={t("configurations.integrations.scopeLabel")}
                onChange={() => undefined}
                options={[
                  {
                    label: t(SCOPE_LABEL_KEYS[vm.scope]),
                    value: vm.scope,
                  },
                ]}
                sheetTitle={t("configurations.integrations.scopeLabel")}
                testID={createTokenTestIds.scope}
                value={vm.scope}
              />
              <SelectField
                closeLabel={t("configurations.integrations.close")}
                disabled={vm.ownerChoices.length === 0}
                error={vm.ownerErrorKey ? t(vm.ownerErrorKey) : undefined}
                label={t("configurations.integrations.owner")}
                onChange={vm.onOwnerChange}
                options={translateChoices(vm.ownerChoices, t)}
                sheetTitle={t("configurations.integrations.owner")}
                testID={createTokenTestIds.owner}
                value={vm.selectedOwnerId}
              />
              <SelectField
                closeLabel={t("configurations.integrations.close")}
                label={t("configurations.integrations.defaultDestination")}
                onChange={vm.onDestinationChange}
                options={vm.destinationOptions.map((option) => ({
                  label:
                    option.value === NO_DESTINATION
                      ? t("configurations.integrations.defaultDestinationNone")
                      : option.label,
                  value: option.value,
                }))}
                sheetTitle={t("configurations.integrations.defaultDestination")}
                testID={createTokenTestIds.defaultDestination}
                value={vm.destination}
              />
              <View style={styles.expiry}>
                <Text.Caption value={t("configurations.integrations.expiry")} />
                <SegmentedControl
                  accessibilityLabel={t("configurations.integrations.expiry")}
                  onChange={vm.onExpiryChange}
                  options={vm.expiryOptions.map((value) => ({
                    label: t(EXPIRY_LABEL_KEYS[value]),
                    value,
                  }))}
                  testID={createTokenTestIds.expiry}
                  value={vm.expiry}
                />
              </View>
            </>
          }
          right={<HelpPanel />}
          testID={createTokenTestIds.sheet}
        />
        {vm.formErrorKey ? (
          <Text.Body
            testID={createTokenTestIds.formError}
            tone="expense"
            value={t(vm.formErrorKey)}
          />
        ) : null}
      </View>
    </BottomSheet>
  );
}

export default Wide;

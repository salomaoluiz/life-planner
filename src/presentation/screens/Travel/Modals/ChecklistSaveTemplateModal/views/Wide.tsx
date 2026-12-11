import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  ChipGroup,
  Text,
  TextField,
} from "@components";
import { useTranslation } from "@presentation/i18n";
import travelTestIds from "@screens/Travel/testIds";

import { ChecklistSaveTemplateVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.checklistTemplate.saveAs;

// Spec 155 section 8: a small modal with the name and the owner of the new template.
function Wide({ vm }: AdaptiveViewProps<ChecklistSaveTemplateVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      footer={
        <Button.Primary
          fullWidth
          label={t("travel.checklistTemplate.save")}
          loading={vm.isSaving}
          onPress={vm.onSave}
          size="lg"
          testID={ids.save}
        />
      }
      footerSecondary={
        <Button.Secondary
          fullWidth
          label={t("travel.checklistTemplate.cancel")}
          onPress={vm.onClose}
          size="lg"
        />
      }
      onClose={vm.onClose}
      presentation="inline"
      size="dialog"
      subtitle={t("travel.checklistTemplate.saveAsBody")}
      testID={ids.sheet}
      title={t("travel.checklistTemplate.saveAs")}
      visible
    >
      <View style={styles.body}>
        <TextField
          autoFocus
          error={
            vm.nameError
              ? t("travel.checklistTemplate.nameRequired")
              : undefined
          }
          label={t("travel.checklistTemplate.name")}
          maxLength={60}
          onChangeText={vm.onNameChange}
          testID={ids.name}
          value={vm.name}
        />
        {vm.options.length > 1 ? (
          <ChipGroup
            label={t("travel.checklistTemplate.owner")}
            mode="single"
            onChange={vm.onOwnerChange}
            options={vm.options}
            value={vm.owner}
          />
        ) : null}
        {vm.failureKey ? (
          <Text.Caption tone="expense" value={t(vm.failureKey)} />
        ) : null}
      </View>
    </BottomSheet>
  );
}

export default Wide;

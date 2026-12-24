import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  Text,
  TextField,
  useDensity,
} from "@components";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

import { TemplateEditVM } from "../hooks";
import styles from "../styles";

const ids = routineTestIds.templateEdit;
const DIALOG_WIDTH = 520;

// "Renomear e descrição" (a small dialog on the web, a bottom sheet on the phone): the name and the description of a saved
// template. The dialog frame is the kit `templates` frame.
function Wide({ vm }: AdaptiveViewProps<TemplateEditVM>) {
  const { t } = useTranslation();
  const compact = useDensity().density === "compact";

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      footer={
        <Button.Primary
          fullWidth={compact}
          label={t("routines.templateEdit.save")}
          loading={vm.isSaving}
          onPress={vm.onSave}
          size={compact ? "cta" : "footer"}
          strong
          testID={ids.save}
        />
      }
      footerSecondary={
        compact ? undefined : (
          <Button.Outline
            label={t("routines.form.cancel")}
            onPress={vm.onClose}
            size="footer"
            strong
            testID={ids.cancel}
          />
        )
      }
      frame="templates"
      onClose={vm.onClose}
      presentation="inline"
      size="form"
      testID={ids.screen}
      title={t("routines.templateEdit.title")}
      visible
      wideMaxWidth={DIALOG_WIDTH}
    >
      <View style={compact ? styles.sheet : styles.dialog}>
        <TextField
          error={
            vm.nameTaken
              ? t("routines.errors.ROUTINE_TEMPLATE_NAME_TAKEN")
              : undefined
          }
          label={t("routines.templateEdit.name")}
          maxLength={vm.nameMax}
          onChangeText={vm.onNameChange}
          testID={ids.name}
          value={vm.name}
        />
        <TextField
          counter={`${vm.description.length}/${vm.descriptionMax}`}
          label={t("routines.templateEdit.description")}
          maxLength={vm.descriptionMax}
          minLines={3}
          multiline
          onChangeText={vm.onDescriptionChange}
          testID={ids.description}
          value={vm.description}
        />
        {vm.formError ? (
          <Text.Caption
            testID={ids.error}
            tone="expense"
            value={t(vm.formError)}
          />
        ) : null}
      </View>
    </BottomSheet>
  );
}

export default Wide;

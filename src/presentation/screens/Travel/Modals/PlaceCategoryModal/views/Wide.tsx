import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  ColorSwatchGroup,
  IconChoiceGroup,
  Text,
  TextField,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import travelTestIds from "@screens/Travel/testIds";

import { PlaceCategoryVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.placeCategories.editor;

// Spec 149 FR 12 ("Web · Categorias de lugares"): name, color swatches and an icon.
function Wide({ vm }: AdaptiveViewProps<PlaceCategoryVM>) {
  const { t } = useTranslation();
  const { styles } = useStyles();

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      footer={
        <Button.Primary
          disabled={vm.isLoading}
          fullWidth
          label={t("travel.placeCategories.form.save")}
          loading={vm.isSaving}
          onPress={vm.onSave}
          size="lg"
          testID={ids.save}
        />
      }
      footerSecondary={
        <Button.Secondary
          fullWidth
          label={t("travel.placeCategories.form.cancel")}
          onPress={vm.onClose}
          size="lg"
          testID={ids.cancel}
        />
      }
      onClose={vm.onClose}
      presentation="inline"
      size="dialog"
      testID={ids.sheet}
      title={t(
        vm.isEditing
          ? "travel.placeCategories.form.titleEdit"
          : "travel.placeCategories.form.titleNew",
      )}
      visible
    >
      {vm.isLoading ? (
        <Skeleton.Card />
      ) : (
        <View style={styles.body}>
          <TextField
            autoFocus
            error={
              vm.nameError ? t("travel.placeForm.nameRequired") : undefined
            }
            label={t("travel.placeCategories.form.name")}
            maxLength={40}
            onChangeText={vm.onNameChange}
            testID={ids.name}
            value={vm.name}
          />
          <ColorSwatchGroup
            label={t("travel.placeCategories.form.color")}
            onChange={vm.onSwatchChange}
            options={vm.swatches.map((value) => ({ label: value, value }))}
            testID={ids.swatch}
            value={vm.swatch}
          />
          <IconChoiceGroup
            label={t("travel.placeCategories.form.icon")}
            onChange={vm.onIconChange}
            options={vm.icons.map((value) => ({ label: value, value }))}
            testID={ids.icon}
            value={vm.icon}
          />
          {vm.failureKey ? (
            <Text.Caption
              testID={ids.error}
              tone="expense"
              value={t(vm.failureKey)}
            />
          ) : null}
        </View>
      )}
    </BottomSheet>
  );
}

export default Wide;

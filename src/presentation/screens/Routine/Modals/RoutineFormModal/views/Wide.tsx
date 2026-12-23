import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  Card,
  FormColumns,
  IconTile,
  SelectField,
  Text,
  TextField,
} from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import RoutineColorPicker from "@screens/Routine/components/RoutineColorPicker";
import RoutineIconPicker from "@screens/Routine/components/RoutineIconPicker";
import routineTestIds from "@screens/Routine/testIds";

import { RoutineFormVM } from "../hooks";

const ids = routineTestIds.form;
const DIALOG_WIDTH = 960;

function Wide({ vm }: AdaptiveViewProps<RoutineFormVM>) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const showErrors = vm.triedSave;
  const column = { gap: spacing.md };
  const nameError = nameErrorText();

  function nameErrorText() {
    if (vm.nameTaken) {
      return t("routines.errors.ROUTINE_NAME_TAKEN");
    }

    return showErrors && vm.errors.name ? t("routines.form.name") : undefined;
  }

  function renderOwner() {
    if (vm.isEditing) {
      return (
        <View style={{ gap: spacing.xxs }}>
          <Text.Caption tone="secondary" value={t("routines.form.owner")} />
          <Text.BodyStrong
            testID={ids.owner}
            value={vm.ownerName || t("routines.form.personal")}
          />
          <Text.Caption
            tone="secondary"
            value={t("routines.form.ownerReadOnlyHint")}
          />
        </View>
      );
    }

    return (
      <View style={{ gap: spacing.xs }}>
        {vm.showOwnerPicker ? (
          <SelectField
            closeLabel={t("common.actions.close")}
            label={t("routines.form.owner")}
            onChange={vm.onOwnerChange}
            options={vm.ownerOptions.map((owner) => ({
              label: owner.isUser ? t("routines.form.personal") : owner.name,
              value: owner.id,
            }))}
            sheetTitle={t("routines.form.owner")}
            testID={ids.owner}
            value={vm.ownerId}
          />
        ) : null}
        <Text.Caption tone="secondary" value={t("routines.form.ownerHint")} />
      </View>
    );
  }

  const left = (
    <View style={column}>
      <TextField
        error={nameError}
        label={t("routines.form.name")}
        maxLength={60}
        onChangeText={vm.onNameChange}
        testID={ids.name}
        value={vm.name}
      />
      {renderOwner()}
      <TextField
        counter={`${vm.description.length}/500`}
        error={
          showErrors && vm.errors.description
            ? t("routines.form.description")
            : undefined
        }
        label={t("routines.form.description")}
        maxLength={500}
        minLines={3}
        multiline
        onChangeText={vm.onDescriptionChange}
        testID={ids.description}
        value={vm.description}
      />
    </View>
  );
  const right = (
    <View style={column}>
      <Card padding="md" variant="raised">
        <View
          style={{
            alignItems: "center",
            flexDirection: "row",
            gap: spacing.md,
          }}
        >
          <IconTile
            color={vm.coverColor}
            name={vm.icon}
            size="xl"
            testID={ids.preview}
          />
          <View style={{ flex: 1, gap: spacing.xxs }}>
            <Text.BodyStrong value={t("routines.form.preview")} />
            <Text.Caption
              tone="secondary"
              value={t("routines.form.previewHelp")}
            />
          </View>
        </View>
      </Card>
      <RoutineColorPicker onChange={vm.onColorChange} value={vm.coverColor} />
      <RoutineIconPicker onSelect={vm.onIconChange} selected={vm.icon} />
    </View>
  );

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      footer={
        <Button.Primary
          fullWidth
          label={t(
            vm.isEditing ? "routines.form.save" : "routines.form.create",
          )}
          loading={vm.isSaving}
          onPress={vm.onSave}
          size="lg"
          testID={ids.save}
        />
      }
      footerSecondary={
        <Button.Secondary
          fullWidth
          label={t("routines.form.cancel")}
          onPress={vm.onClose}
          size="lg"
          testID={ids.cancel}
        />
      }
      onClose={vm.onClose}
      presentation="inline"
      size="form"
      title={t(
        vm.isEditing ? "routines.form.title.edit" : "routines.form.title.new",
      )}
      visible
      wideMaxWidth={DIALOG_WIDTH}
    >
      <View style={column}>
        <FormColumns left={left} right={right} />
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

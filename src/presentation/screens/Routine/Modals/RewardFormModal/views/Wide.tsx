import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  DashedNote,
  FormColumns,
  InfoPanel,
  Text,
  TextField,
  useDensity,
} from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

import { RewardFormVM } from "../hooks";

const ids = routineTestIds.points.rewardModal;

// "Web · Nova recompensa" (880 wide, two columns): name, points and description | the weight to points scale and the
// estimate of the typed value; the same content stacked as a sheet on the phone.
function Wide({ vm }: AdaptiveViewProps<RewardFormVM>) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const compact = useDensity().density === "compact";

  const left = (
    <View style={{ gap: spacing.sm }}>
      <TextField
        autoFocus
        error={vm.nameError}
        label={t("routines.points.rewardForm.name")}
        maxLength={60}
        onChangeText={vm.onNameChange}
        placeholder={t("routines.points.rewardForm.namePlaceholder")}
        testID={ids.name}
        value={vm.values.name}
      />
      <TextField
        error={vm.pointsError}
        keyboardType="number-pad"
        label={t("routines.points.rewardForm.points")}
        onChangeText={vm.onPointsChange}
        testID={ids.points}
        value={vm.values.points}
      />
      <TextField
        counter={vm.descriptionCounter}
        label={t("routines.points.rewardForm.description")}
        maxLength={200}
        multiline
        onChangeText={vm.onDescriptionChange}
        testID={ids.description}
        value={vm.values.description}
      />
      {vm.canArchive ? (
        <Button.Ghost
          label={vm.archiveLabel}
          onPress={vm.onArchive}
          testID={ids.archive}
          tone="expense"
        />
      ) : null}
    </View>
  );
  const right = (
    <View style={{ gap: spacing.md }}>
      <InfoPanel
        compact={compact}
        lines={vm.scale.map(
          (row) => `• ${row.weight} · ${row.label}: ${row.points}`,
        )}
        title={t("routines.points.rewardForm.scale")}
      />
      {vm.estimate ? <DashedNote text={vm.estimate} /> : null}
      {vm.formError ? (
        <Text.Caption testID={ids.error} tone="expense" value={vm.formError} />
      ) : null}
    </View>
  );

  return (
    <BottomSheet
      closeLabel={t("routines.swap.modal.close")}
      footer={
        <Button.Primary
          disabled={!vm.canSubmit}
          fullWidth={compact}
          label={t("routines.points.rewardForm.save")}
          loading={vm.isSaving}
          onPress={vm.onSubmit}
          size={compact ? "sheet" : "dialog"}
          strong
          testID={ids.save}
        />
      }
      footerSecondary={
        compact ? undefined : (
          <Button.Outline
            label={t("common.actions.cancel")}
            onPress={vm.onCancel}
            size="dialog"
            strong
            testID={ids.cancel}
          />
        )
      }
      frame="request"
      onClose={vm.onCancel}
      presentation="inline"
      size="form"
      testID={ids.screen}
      title={t(
        vm.editing
          ? "routines.points.rewardForm.titleEdit"
          : "routines.points.rewardForm.titleNew",
      )}
      visible
      wideMaxWidth={880}
    >
      {compact ? (
        <View style={{ gap: spacing.md }}>
          {left}
          {right}
        </View>
      ) : (
        <FormColumns left={left} right={right} />
      )}
    </BottomSheet>
  );
}

export default Wide;

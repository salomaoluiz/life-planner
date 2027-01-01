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

import { GoalVM } from "../hooks";

const ids = routineTestIds.points.goalModal;

// "Web · Meta da família" (880 wide, two columns): points and reward, "Remove goal" | the last months earned and the
// repeat note; the same content stacked as a sheet on the phone.
function Wide({ vm }: AdaptiveViewProps<GoalVM>) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const compact = useDensity().density === "compact";

  const left = (
    <View style={{ gap: spacing.sm }}>
      <TextField
        autoFocus
        error={vm.pointsError}
        keyboardType="number-pad"
        label={t("routines.points.goalModal.points")}
        onChangeText={vm.onPointsChange}
        testID={ids.points}
        value={vm.values.points}
      />
      <TextField
        counter={vm.counter}
        error={vm.rewardError}
        label={t("routines.points.goalModal.reward")}
        maxLength={80}
        onChangeText={vm.onRewardChange}
        testID={ids.reward}
        value={vm.values.reward}
      />
      {vm.canRemove ? (
        <Button.Ghost
          label={t("routines.points.goalModal.remove")}
          onPress={vm.onRemove}
          testID={ids.remove}
          tone="expense"
        />
      ) : null}
    </View>
  );
  const right = (
    <View style={{ gap: spacing.md }}>
      {vm.months.length > 0 ? (
        <InfoPanel
          compact={compact}
          lines={vm.months.map((item) => `• ${item.label}: ${item.earned}`)}
          title={t("routines.points.goalModal.months")}
        />
      ) : (
        <Text.Caption
          tone="secondary"
          value={t("routines.points.goalModal.monthsEmpty")}
        />
      )}
      <DashedNote text={t("routines.points.goalModal.hint")} />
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
          fullWidth={compact}
          label={t("routines.points.goalModal.save")}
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
      title={t("routines.points.goalModal.title")}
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

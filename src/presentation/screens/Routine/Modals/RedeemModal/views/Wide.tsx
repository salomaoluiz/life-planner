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

import { RedeemVM } from "../hooks";

const ids = routineTestIds.points.redeemModal;

// "Web · Resgatar recompensa" (880 wide, two columns): the reward and the note | the balance math and the reserve
// explanation; the same content stacked as a sheet on the phone.
function Wide({ vm }: AdaptiveViewProps<RedeemVM>) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const compact = useDensity().density === "compact";

  const left = (
    <View style={{ gap: spacing.sm }}>
      <Text.Heading size={18} value={vm.rewardName} weight="800" />
      {vm.description ? (
        <Text.Body size={14} tone="secondary" value={vm.description} />
      ) : null}
      <TextField
        counter={vm.counter}
        label={t("routines.points.redeem.note")}
        maxLength={200}
        onChangeText={vm.onNoteChange}
        testID={ids.note}
        value={vm.note}
      />
    </View>
  );
  const right = (
    <View style={{ gap: spacing.md }}>
      <InfoPanel
        compact={compact}
        lines={vm.lines}
        title={t("routines.points.redeem.title")}
      />
      <DashedNote text={vm.explain} />
      {vm.errorText || vm.shortText ? (
        <Text.Caption
          testID={ids.error}
          tone="expense"
          value={vm.errorText ?? vm.shortText ?? ""}
        />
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
          label={t("routines.points.redeem.submit")}
          loading={vm.isSaving}
          onPress={vm.onSubmit}
          size={compact ? "sheet" : "dialog"}
          strong
          testID={ids.confirm}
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
      title={t("routines.points.redeem.title")}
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

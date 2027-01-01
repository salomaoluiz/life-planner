import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  DashedNote,
  SwitchRow,
  Text,
  useDensity,
} from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

import { PointsSettingsVM } from "../hooks";

const ids = routineTestIds.points;

// "Configurações das rotinas": the per-family switch with its state and the off / on explanation, on a sheet.
function Wide({ vm }: AdaptiveViewProps<PointsSettingsVM>) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const compact = useDensity().density === "compact";

  return (
    <BottomSheet
      closeLabel={t("routines.swap.modal.close")}
      footer={
        <Button.Primary
          fullWidth={compact}
          label={t("common.actions.close")}
          onPress={vm.onClose}
          size={compact ? "sheet" : "dialog"}
          strong
          testID={ids.settingsModal.close}
        />
      }
      frame="request"
      onClose={vm.onClose}
      presentation="inline"
      size="form"
      subtitle={vm.status}
      testID={ids.settingsModal.screen}
      title={t("routines.points.settings.title")}
      visible
      wideMaxWidth={560}
    >
      <View style={{ gap: spacing.md }}>
        <SwitchRow
          hint={vm.status}
          label={vm.label}
          onToggle={vm.onToggle}
          testID={ids.settingsSwitch(vm.familyId)}
          value={vm.enabled}
          variant="flat"
        />
        <DashedNote text={vm.hint} />
        {vm.errorText ? (
          <Text.Caption
            testID={ids.settingsModal.error}
            tone="expense"
            value={vm.errorText}
          />
        ) : null}
      </View>
    </BottomSheet>
  );
}

export default Wide;

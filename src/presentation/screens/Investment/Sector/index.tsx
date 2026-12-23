import { StyleSheet, View } from "react-native";

import { BottomSheet, Button, Chip, Text, TextField } from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import investmentTestIds from "@screens/Investment/testIds";

import useSectorDialogViewModel, {
  SECTOR_MAX,
  SectorDialogProps,
} from "./hooks/useSectorDialogViewModel";

export { SectorDialogAsset } from "./hooks/useSectorDialogViewModel";

const ids = investmentTestIds.sector;

// Spec 170 FR 25: the dialog that sets the sector of an asset by hand (opened from the review panel and from the asset
// edit modal). It saves by itself, so the screen behind it keeps its answers and its form.
function SectorDialog(props: SectorDialogProps) {
  const vm = useSectorDialogViewModel(props);
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const { asset } = props;
  const styles = StyleSheet.create({
    body: { gap: spacing.md },
    chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
    footer: {
      flexDirection: "row",
      gap: spacing.sm,
      justifyContent: "flex-end",
    },
  });

  return (
    <BottomSheet
      closeLabel={t("investment.asset.sector.cancel")}
      footer={
        <View style={styles.footer}>
          <Button.Secondary
            label={t("investment.asset.sector.cancel")}
            onPress={props.onClose}
            testID={ids.cancel}
          />
          <Button.Primary
            disabled={!vm.canSave}
            label={t("investment.asset.sector.save")}
            loading={vm.isSaving}
            onPress={vm.onSave}
            testID={ids.save}
          />
        </View>
      }
      onClose={props.onClose}
      size="dialog"
      testID={ids.dialog}
      title={t("investment.asset.sector.edit", {
        ticker: asset.ticker ?? asset.name,
      })}
      visible={props.visible}
    >
      <View style={styles.body}>
        <Text.Body tone="secondary" value={t("investment.asset.sector.help")} />
        <TextField
          error={vm.tooLong ? t("investment.asset.sector.tooLong") : undefined}
          label={t("investment.asset.sector.label")}
          maxLength={SECTOR_MAX + 20}
          onChangeText={vm.onChange}
          testID={ids.input}
          value={vm.text}
        />
        {vm.sectors.length > 0 ? (
          <View style={styles.body}>
            <Text.Caption
              tone="secondary"
              value={t("investment.asset.sector.used")}
            />
            <View style={styles.chips}>
              {vm.sectors.map((sector, index) => (
                <Chip
                  key={sector}
                  label={sector}
                  onPress={() => vm.onChip(sector)}
                  selected={
                    sector.toLowerCase() === vm.text.trim().toLowerCase()
                  }
                  testID={ids.chip(index)}
                />
              ))}
            </View>
          </View>
        ) : null}
        {vm.canBackToAuto ? (
          <Button.Ghost
            disabled={vm.isSaving}
            label={t("investment.asset.sector.backToAuto")}
            onPress={vm.onBackToAuto}
            testID={ids.backToAuto}
          />
        ) : null}
        {vm.failure ? (
          <Text.Body
            tone="expense"
            value={t(vm.failure.key, vm.failure.params)}
          />
        ) : null}
      </View>
    </BottomSheet>
  );
}

export default SectorDialog;

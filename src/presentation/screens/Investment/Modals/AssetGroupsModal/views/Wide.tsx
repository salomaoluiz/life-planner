import { StyleSheet, View } from "react-native";

import {
  AdaptiveViewProps,
  Badge,
  BottomSheet,
  Button,
  Checkbox,
  Text,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import matrixTestIds from "@screens/Investment/Matrix/testIds";

import { AssetGroupsModalVM } from "../hooks";

// "Groups of this asset": the groups allowed for the class of the asset; it applies from the next review.
function Wide({ vm }: AdaptiveViewProps<AssetGroupsModalVM>) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const styles = StyleSheet.create({
    body: { gap: spacing.sm },
    row: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
  });

  return (
    <BottomSheet
      closeLabel={t("investment.reviews.modal.cancel")}
      footer={
        <Button.Primary
          disabled={!vm.canSave}
          label={t("investment.matrix.assetGroups.save")}
          loading={vm.isSaving}
          onPress={vm.onSave}
          testID={matrixTestIds.assetGroups.save}
        />
      }
      footerStart={
        <Button.Ghost
          label={t("investment.matrix.manageGroups")}
          onPress={vm.onManage}
          testID={matrixTestIds.assetGroups.manage}
        />
      }
      onClose={vm.onClose}
      presentation="inline"
      size="form"
      title={t("investment.matrix.groupsOfAsset")}
      visible
    >
      <View style={styles.body} testID={matrixTestIds.assetGroups.root}>
        <Text.Caption
          tone="secondary"
          value={t("investment.matrix.groupsOfAssetHelp")}
        />
        {vm.isLoading ? <Skeleton.ListItem /> : null}
        {vm.groups.length === 0 && !vm.isLoading ? (
          <Text.Body
            tone="secondary"
            value={t("investment.matrix.assetGroups.none")}
          />
        ) : null}
        {vm.groups.map((group) => (
          <View key={group.id} style={styles.row}>
            <Checkbox
              checked={vm.ids.includes(group.id)}
              label={group.name}
              onChange={() => vm.onToggle(group.id)}
              testID={matrixTestIds.assetGroups.group(group.id)}
            />
            <Badge
              label={
                group.kind === "ELIMINATORY"
                  ? t("investment.matrix.eliminatory")
                  : t("investment.matrix.weight", { weight: group.weight ?? 1 })
              }
              tone={group.kind === "ELIMINATORY" ? "expense" : "accent"}
            />
          </View>
        ))}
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

export default Wide;

import { StyleSheet, View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  Checkbox,
  ChipGroup,
  Text,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import { translateChoices } from "@screens/Financial/models/ownerOptions";
import matrixTestIds from "@screens/Investment/Matrix/testIds";

import { MatrixCopyModalVM } from "../hooks";

// "Copy groups from…": pick the source owner, untick what should not be copied, then copy.
function Wide({ vm }: AdaptiveViewProps<MatrixCopyModalVM>) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const styles = StyleSheet.create({ body: { gap: spacing.md } });

  return (
    <BottomSheet
      closeLabel={t("investment.reviews.modal.cancel")}
      footer={
        <Button.Primary
          disabled={!vm.canSave}
          label={t("investment.matrix.copyModal.copy")}
          loading={vm.isSaving}
          onPress={vm.onSave}
          testID={matrixTestIds.copyModal.save}
        />
      }
      onClose={vm.onClose}
      presentation="inline"
      size="form"
      title={t("investment.matrix.copyFrom")}
      visible
    >
      <View style={styles.body} testID={matrixTestIds.copyModal.root}>
        <ChipGroup
          layout="wrap"
          mode="single"
          onChange={vm.onSourceChange}
          options={translateChoices(vm.sourceChoices, t)}
          testID={matrixTestIds.copyModal.source}
          value={vm.sourceId}
        />
        {vm.isLoading ? <Skeleton.ListItem /> : null}
        {vm.groups.length === 0 && !vm.isLoading ? (
          <Text.Body
            tone="secondary"
            value={t("investment.matrix.copyModal.none")}
          />
        ) : null}
        {vm.groups.map((group) => (
          <Checkbox
            checked={vm.chosenIds.includes(group.id)}
            key={group.id}
            label={`${group.name} · ${t("investment.matrix.template.questions", { count: group.questions.length })}`}
            onChange={() => vm.onToggle(group.id)}
            testID={matrixTestIds.copyModal.group(group.id)}
          />
        ))}
        <Checkbox
          checked={vm.applyExisting}
          label={t("investment.matrix.copyModal.applyExisting")}
          onChange={vm.onApplyExistingChange}
        />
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

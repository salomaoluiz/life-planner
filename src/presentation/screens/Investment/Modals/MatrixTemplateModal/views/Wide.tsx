import { StyleSheet, View } from "react-native";

import {
  AdaptiveViewProps,
  Badge,
  BottomSheet,
  Button,
  Card,
  Checkbox,
  Text,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import matrixTestIds from "@screens/Investment/Matrix/testIds";

import { MatrixTemplateModalVM } from "../hooks";

// "Use suggested template": the groups with their classes, question count and weight, then "Create groups".
function Wide({ vm }: AdaptiveViewProps<MatrixTemplateModalVM>) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const styles = StyleSheet.create({
    body: { gap: spacing.md },
    chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
    row: { gap: spacing.xs },
  });

  return (
    <BottomSheet
      closeLabel={t("investment.reviews.modal.cancel")}
      footer={
        <Button.Primary
          disabled={!vm.canSave}
          label={t("investment.matrix.template.create")}
          loading={vm.isSaving}
          onPress={vm.onSave}
          testID={matrixTestIds.templateModal.create}
        />
      }
      footerStart={
        <Text.Caption
          tone="secondary"
          value={t("investment.matrix.template.summary", {
            groups: vm.selectedCount,
            questions: vm.questionCount,
          })}
        />
      }
      onClose={vm.onClose}
      presentation="inline"
      size="form"
      title={t("investment.matrix.template.action")}
      visible
    >
      <View style={styles.body} testID={matrixTestIds.templateModal.root}>
        {vm.isLoading ? <Skeleton.ListItem /> : null}
        {vm.groups.map((group) => (
          <Card key={group.key} variant="raised">
            <View style={styles.row}>
              <Checkbox
                checked={vm.keys.includes(group.key)}
                label={group.name}
                onChange={() => vm.onToggle(group.key)}
                testID={matrixTestIds.templateModal.group(group.key)}
              />
              <View style={styles.chips}>
                <Badge
                  label={
                    group.kind === "ELIMINATORY"
                      ? t("investment.matrix.eliminatory")
                      : t("investment.matrix.weight", {
                          weight: group.weight ?? 1,
                        })
                  }
                  tone={group.kind === "ELIMINATORY" ? "expense" : "accent"}
                />
                {group.classes.map((item) => (
                  <Badge
                    key={item.assetClass}
                    label={t(
                      `investment.classGroup.${item.assetClass}` as TranslationKeys,
                    )}
                    tone="neutral"
                  />
                ))}
              </View>
              <Text.Caption
                tone="secondary"
                value={t("investment.matrix.template.questions", {
                  count: group.questions.length,
                })}
              />
            </View>
          </Card>
        ))}
        <Checkbox
          checked={vm.applyExisting}
          label={t("investment.matrix.template.applyExisting")}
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

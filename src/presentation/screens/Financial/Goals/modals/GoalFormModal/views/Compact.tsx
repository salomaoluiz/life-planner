import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  ErrorState,
  Text,
  Touchable,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import {
  formatMoney,
  monthText,
} from "@screens/Financial/Goals/models/goalFormat";

import GoalFields from "../components/GoalFields";
import PlanPreview from "../components/PlanPreview";
import SourceSheet from "../components/SourceSheet";
import { GoalFormVM } from "../hooks";
import useStyles from "../styles";
import testIds from "../testIds";

// Spec 168 FR 27 and the "Celular · Novo objetivo (bottom sheet)" artboard: one column, the sources as rows that open
// a small sheet, and the preview collapsed behind "Prévia · R$ X por mês".
function Compact({ vm }: AdaptiveViewProps<GoalFormVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const state = vm.state;
  const sheetSource = vm.sources.find((source) => source.key === vm.sheetKey);
  const sheetIndex = vm.sources.findIndex(
    (source) => source.key === vm.sheetKey,
  );

  function renderBody() {
    if (vm.isNotFound) {
      return (
        <ErrorState
          message={t("financial.goals.detail.notFound")}
          onRetry={vm.onClose}
          retryLabel={t("common.actions.close")}
        />
      );
    }
    if (vm.isLoading || !state) {
      return <Skeleton.ListItem testID="goal-form-skeleton" />;
    }

    return (
      <View style={styles.block}>
        <GoalFields compact vm={vm} />
        <Touchable
          accessibilityLabel={t("financial.goals.form.previewCollapsed", {
            amount: formatMoney(
              vm.preview?.neededThisMonth ?? 0,
              vm.languageTag,
            ),
          })}
          accessibilityRole="button"
          onPress={vm.onTogglePreview}
          testID={testIds.previewToggle}
        >
          <View style={styles.previewToggle}>
            <Text.BodyStrong
              value={t("financial.goals.form.previewCollapsed", {
                amount: formatMoney(
                  vm.preview?.neededThisMonth ?? 0,
                  vm.languageTag,
                ),
              })}
            />
            <Text.Caption
              tone="secondary"
              value={vm.isPreviewOpen ? "▲" : "▼"}
            />
          </View>
        </Touchable>
        {vm.isPreviewOpen ? (
          <PlanPreview
            languageTag={vm.languageTag}
            loading={vm.previewLoading}
            name={state.name}
            preview={vm.preview}
          />
        ) : null}
        {vm.preview && !vm.isPreviewOpen ? (
          <Text.Caption
            tone="secondary"
            value={t("financial.goals.previewMonthsValue", {
              count: vm.preview.monthsLeft,
              from: vm.preview.plan[0]
                ? monthText(vm.preview.plan[0].month, vm.languageTag)
                : "",
              to: vm.preview.plan[vm.preview.plan.length - 1]
                ? monthText(
                    vm.preview.plan[vm.preview.plan.length - 1].month,
                    vm.languageTag,
                  )
                : "",
            })}
          />
        ) : null}
        {vm.formErrorKey ? (
          <Text.Body
            testID={testIds.error}
            tone="expense"
            value={t(vm.formErrorKey)}
          />
        ) : null}
      </View>
    );
  }

  return (
    <>
      <BottomSheet
        closeLabel={t("common.actions.close")}
        footer={
          <Button.Primary
            fullWidth
            label={t(
              vm.isEditing
                ? "financial.goals.form.saveChanges"
                : "financial.goals.form.save",
            )}
            loading={vm.isSaving}
            onPress={vm.onSave}
            size="lg"
            testID={testIds.save}
          />
        }
        onClose={vm.onClose}
        presentation="inline"
        size="form"
        testID={testIds.sheet}
        title={t(
          vm.isEditing
            ? "financial.goals.form.editTitle"
            : "financial.goals.form.newTitle",
        )}
        visible
      >
        {renderBody()}
      </BottomSheet>
      <SourceSheet
        index={sheetIndex}
        onCap={vm.onSourceCap}
        onClose={vm.onCloseSheet}
        onMode={vm.onSourceMode}
        onRemove={vm.onRemoveSource}
        source={sheetSource}
      />
    </>
  );
}

export default Compact;

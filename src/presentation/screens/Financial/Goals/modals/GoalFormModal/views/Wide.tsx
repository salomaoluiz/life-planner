import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  ErrorState,
  FormColumns,
  Text,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";

import GoalFields from "../components/GoalFields";
import PlanPreview from "../components/PlanPreview";
import { GoalFormVM } from "../hooks";
import testIds from "../testIds";

// Spec 168 section 8 and the "Novo objetivo (modal 2 colunas)" artboard: the fields on the left, "Prévia do plano" on
// the right (about 960 px; the columns stack below the tablet width).
function Wide({ vm }: AdaptiveViewProps<GoalFormVM>) {
  const { t } = useTranslation();
  const state = vm.state;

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
      <FormColumns
        left={
          <>
            <GoalFields vm={vm} />
            {vm.formErrorKey ? (
              <Text.Body
                testID={testIds.error}
                tone="expense"
                value={t(vm.formErrorKey)}
              />
            ) : null}
          </>
        }
        right={
          <View>
            <PlanPreview
              languageTag={vm.languageTag}
              loading={vm.previewLoading}
              name={state.name}
              preview={vm.preview}
            />
          </View>
        }
        testID={testIds.sheet}
      />
    );
  }

  return (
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
      wideMaxWidth={960}
    >
      {renderBody()}
    </BottomSheet>
  );
}

export default Wide;

import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  FormColumns,
  SelectField,
  SurfaceBlock,
  Text,
  WarnPanel,
} from "@components";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

import CandidateList from "../components/CandidateList";
import SubmitError from "../components/SubmitError";
import { LinkExpensesVM } from "../hooks";

const ids = routineTestIds.linkExpenses;

// Spec 187 FR 3-5 (artboard "Web · Rotina Gastos", the "Ligar gastos" dialog, 1080 wide): the candidates on the left (1.5fr), the
// aside on the right (1fr) with the task select, the picked total and count, the amber and the muted notes; Cancel and
// "Link N expenses" in the sticky footer, a refusal at its left.
function Wide({ vm }: AdaptiveViewProps<LinkExpensesVM>) {
  const { t } = useTranslation();

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      footer={
        <Button.Primary
          disabled={vm.selectedCount === 0}
          label={vm.confirmLabel}
          loading={vm.isSaving}
          onPress={vm.onSubmit}
          size="link"
          strong
          testID={ids.confirm}
        />
      }
      footerSecondary={
        <Button.Outline
          label={t("routines.linkExpenses.cancel")}
          onPress={vm.onCancel}
          size="link"
          strong
          testID={ids.cancel}
        />
      }
      footerStart={vm.errorKey ? <SubmitError vm={vm} /> : undefined}
      frame="linkExpenses"
      onClose={vm.onCancel}
      presentation="inline"
      size="form"
      subtitle={vm.subtitle}
      testID={ids.screen}
      title={vm.title}
      visible
    >
      <FormColumns
        columnGap={28}
        left={<CandidateList compact={false} vm={vm} />}
        leftFlex={1.5}
        plain
        right={
          <SurfaceBlock gap={16} variant="aside">
            <SelectField
              closeLabel={t("common.actions.close")}
              label={t("routines.linkExpenses.task")}
              onChange={vm.onTaskChange}
              options={vm.taskOptions}
              sheetTitle={t("routines.linkExpenses.task")}
              testID={ids.task}
              value={vm.taskId}
            />
            <View style={{ gap: 6 }}>
              <Text.Caption
                size={13}
                value={t("routines.linkExpenses.selected")}
                weight="800"
              />
              <Text.Body
                size={24}
                testID={ids.total}
                value={vm.total}
                weight="800"
              />
              <Text.Caption
                size={12}
                testID={ids.count}
                tone="secondary"
                value={vm.countText}
                weight="600"
              />
              {vm.totalForeign ? (
                <Text.Caption
                  size={12}
                  tone="secondary"
                  value={t("routines.linkExpenses.foreign")}
                  weight="600"
                />
              ) : null}
            </View>
            <WarnPanel
              body={t("routines.linkExpenses.note")}
              testID={ids.note}
              tone="amber"
            />
            <Text.Caption
              lineHeight={18}
              size={12}
              tone="secondary"
              value={t("routines.linkExpenses.movedNote")}
              weight="600"
            />
          </SurfaceBlock>
        }
        rightFlex={1}
        testID={ids.screen}
      />
    </BottomSheet>
  );
}

export default Wide;

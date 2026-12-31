import { useEffect, useState } from "react";
import { View } from "react-native";

import { BottomSheet, Button, ModeCard, Text } from "@components";
import {
  RoutineExpenseGroupType,
  RoutineExpenseScope,
} from "@domain/entities/routine/RoutineExpenseEntities";
import { scopeOptions } from "@domain/services/routine/expenseScope";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

export interface ExpenseScopeDialogProps {
  groupType: RoutineExpenseGroupType;
  // `unlink` says that nothing is deleted; `changeTask` asks the same question for the task of the rows.
  kind: "changeTask" | "unlink";
  loading?: boolean;
  onCancel: () => void;
  onConfirm: (scope: RoutineExpenseScope) => void;
  visible: boolean;
}

const ids = routineTestIds.expenses.scope;

// Spec 187 FR 12 (the 030 / 034 dialogs): "Only this one, This and the next ones, All of them" for a plan or a series row, three
// compact `ModeCard` tiles (ids per option: the kit radio group is not found by id on the web) with the first one picked.
// Only opened for a row whose group needs a scope (`needsScope`); any other group answers with no options and nothing shows.
function ExpenseScopeDialog(props: ExpenseScopeDialogProps) {
  const { t } = useTranslation();
  const options = scopeOptions(props.groupType);
  const [scope, setScope] = useState<RoutineExpenseScope>(
    RoutineExpenseScope.ONLY_THIS,
  );
  const unlink = props.kind === "unlink";

  useEffect(() => {
    if (props.visible) {
      setScope(RoutineExpenseScope.ONLY_THIS);
    }
  }, [props.visible]);

  if (!props.visible || options.length === 0) {
    return null;
  }

  return (
    <BottomSheet
      closeLabel={t("routines.expenses.scope.cancel")}
      footer={
        <Button.Primary
          fullWidth
          label={t(
            unlink
              ? "routines.expenses.scope.confirmUnlink"
              : "routines.expenses.scope.confirmChange",
          )}
          loading={props.loading}
          onPress={() => props.onConfirm(scope)}
          size="lg"
          testID={ids.confirm}
        />
      }
      footerSecondary={
        <Button.Secondary
          fullWidth
          label={t("routines.expenses.scope.cancel")}
          onPress={props.onCancel}
          size="lg"
          testID={ids.cancel}
        />
      }
      onClose={props.onCancel}
      testID={ids.dialog}
      title={t(
        unlink
          ? "routines.expenses.scope.unlinkTitle"
          : "routines.expenses.scope.changeTitle",
      )}
      visible
    >
      {unlink ? (
        <Text.Body tone="secondary" value={t("routines.expenses.scope.body")} />
      ) : null}
      <View style={{ gap: 8 }}>
        {options.map((option) => (
          <ModeCard
            hint={t(`routines.expenses.scope.hints.${option}`)}
            key={option}
            label={t(`routines.expenses.scope.options.${option}`)}
            onPress={() => setScope(option)}
            selected={scope === option}
            size="compact"
            testID={routineTestIds.expenses.scope.option(option)}
          />
        ))}
      </View>
    </BottomSheet>
  );
}

export default ExpenseScopeDialog;

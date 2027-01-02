import { StyleSheet, View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  ErrorState,
  ProgressBar,
  SurfaceBlock,
  Text,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

import DayAndAmount from "../components/DayAndAmount";
import EntryList from "../components/EntryList";
import { GoalEntryVM } from "../hooks";

const ids = routineTestIds.goal;
const DIALOG_WIDTH = 960;

// Spec 191 (artboard "Web · Hoje com hábitos e modal de registro em 2 colunas"): a 960 px dialog. Left: the day pills, the
// amount with its unit, the quick chips and the hints. Right: "Registros de hoje" with the total of the goal, the 10 px bar
// and the entries with their time and "Apagar". Footer: Cancel and "Registrar".
function Wide({ vm }: AdaptiveViewProps<GoalEntryVM>) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const styles = StyleSheet.create({
    left: { flex: 1, padding: spacing.xl },
    right: { flex: 1 },
    root: { flexDirection: "row" },
    totalRow: {
      alignItems: "baseline",
      flexDirection: "row",
      justifyContent: "space-between",
    },
  });
  const day = vm.dayPills.find((pill) => pill.date === vm.selectedDate);

  function renderBody() {
    if (vm.errorKey) {
      return (
        <ErrorState
          message={t(vm.errorKey)}
          onRetry={vm.onRetry}
          retryLabel={t("routines.goal.retry")}
        />
      );
    }

    if (vm.isLoading || !vm.view) {
      return <Skeleton.Card />;
    }

    return (
      <View style={styles.root}>
        <View style={styles.left}>
          <DayAndAmount compact={false} vm={vm} />
        </View>
        <View style={styles.right}>
          <SurfaceBlock fill gap={spacing.md} variant="dialogAside">
            <View style={styles.totalRow}>
              <Text.Caption
                size={13}
                tone="secondary"
                value={t("routines.goal.entriesOf", {
                  day: (day?.label ?? "").toLowerCase(),
                })}
                weight="800"
              />
              <Text.BodyStrong testID={ids.modalTotal} value={vm.total} />
            </View>
            <ProgressBar
              accessibilityLabel={vm.total}
              progress={vm.barPct / 100}
              size="home"
              tone={vm.done ? "income" : "accent"}
            />
            <EntryList
              compact={false}
              disabled={!vm.canLog}
              entries={vm.entries}
              onRemove={vm.onRemove}
            />
            {vm.failed ? (
              <Text.Caption
                testID={ids.modalError}
                tone="expense"
                value={t("routines.goal.notLogged")}
              />
            ) : null}
            <Text.Caption
              size={12}
              tone="secondary"
              value={t("routines.goal.belowHint")}
              weight="600"
            />
            {vm.online ? null : (
              <Text.Caption
                size={12}
                tone="expense"
                value={t("routines.goal.offline")}
                weight="700"
              />
            )}
          </SurfaceBlock>
        </View>
      </View>
    );
  }

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      footer={
        <Button.Primary
          disabled={vm.submitDisabled}
          label={t("routines.goal.log")}
          onPress={vm.onSubmit}
          size="footer"
          strong
          testID={ids.modalSubmit}
        />
      }
      footerSecondary={
        <Button.Outline
          label={t("routines.goal.cancel")}
          onPress={vm.onClose}
          size="footer"
          strong
        />
      }
      frame="templates"
      onClose={vm.onClose}
      presentation="inline"
      size="form"
      subtitle={vm.subtitle}
      testID={ids.modal}
      title={vm.taskName === "" ? t("routines.goal.modalTitle") : vm.taskName}
      visible
      wideMaxWidth={DIALOG_WIDTH}
    >
      {renderBody()}
    </BottomSheet>
  );
}

export default Wide;

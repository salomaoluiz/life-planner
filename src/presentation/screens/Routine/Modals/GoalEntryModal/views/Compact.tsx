import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  ChipGroup,
  ErrorState,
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

// Spec 191 (artboard "Celular · Hoje e folha de registro"): a bottom sheet with the total of the day, the chips in one row,
// "Other value", the last 4 entries with "Apagar" and the day picker at the bottom (up to 7 days back).
function Compact({ vm }: AdaptiveViewProps<GoalEntryVM>) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();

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
      <View style={{ gap: spacing.md }}>
        <Text.Caption
          size={13}
          testID={ids.modalTotal}
          tone="secondary"
          value={vm.total}
          weight="700"
        />
        <DayAndAmount compact vm={vm} />
        <EntryList
          compact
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
        {vm.online ? null : (
          <Text.Caption
            size={12}
            tone="expense"
            value={t("routines.goal.offline")}
            weight="700"
          />
        )}
        <ChipGroup
          label={t("routines.goal.dayLabel")}
          mode="single"
          onChange={vm.onDayChange}
          options={vm.dayPills.map((pill) => ({
            label: pill.label,
            testID: ids.modalDay(pill.date),
            value: pill.date,
          }))}
          value={vm.selectedDate}
        />
      </View>
    );
  }

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      frame="templates"
      onClose={vm.onClose}
      presentation="inline"
      subtitle={vm.total === "" ? vm.subtitle : undefined}
      testID={ids.modal}
      title={vm.taskName === "" ? t("routines.goal.modalTitle") : vm.taskName}
      visible
    >
      {renderBody()}
    </BottomSheet>
  );
}

export default Compact;

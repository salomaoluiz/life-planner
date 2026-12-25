import { View } from "react-native";

import { AdaptiveViewProps, IconButton, Screen, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import OwnerChips from "@screens/Routine/components/OwnerChips";
import RoutineFilter from "@screens/Routine/components/RoutineFilter";
import TodayToast from "@screens/Routine/components/TodayToast";
import routineTestIds from "@screens/Routine/testIds";

import AlertsBlock from "../components/AlertsBlock";
import MissedSection from "../components/MissedSection";
import OverdueEmpty from "../components/OverdueEmpty";
import OverdueGate from "../components/OverdueGate";
import OverdueGroup from "../components/OverdueGroup";
import PersonChips from "../components/PersonChips";
import { RoutineOverdueVM } from "../hooks";
import useStyles from "../styles";

const ids = routineTestIds.overdue;
const BUTTON_RADIUS = 12;

// "Celular · Atrasadas": the back button, the title and the filter icon, the chips scrolling sideways, the alert, one
// card per person and the folded missed section.
function Compact({ vm }: AdaptiveViewProps<RoutineOverdueVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  return (
    <Screen
      overlay={
        <TodayToast
          compact
          onHide={vm.mutations.dismissToast}
          testIDs={{ toast: ids.toast, undo: ids.toastUndo }}
          toast={vm.mutations.toast}
        />
      }
      scroll
      testID={ids.screen}
    >
      <View style={styles.screen}>
        <View style={styles.headerCompact}>
          <IconButton
            accessibilityLabel={t("routines.overdue.back")}
            cornerRadius={BUTTON_RADIUS}
            name="chevron-left"
            onPress={vm.onBack}
            size={18}
            testID={ids.back}
            variant="surface"
          />
          <View style={styles.spacer}>
            <Text.Display
              accessibilityRole="header"
              size={24}
              value={t("routines.overdue.title")}
              weight="800"
            />
          </View>
          <IconButton
            accessibilityLabel={t("routines.overdue.filter.a11y")}
            cornerRadius={BUTTON_RADIUS}
            name="filter-variant"
            onPress={vm.filter.onOpen}
            size={18}
            variant="surface"
          />
        </View>
        <OverdueGate vm={vm}>
          <OwnerChips
            chips={vm.ownerChips}
            onChange={vm.onOwnerChange}
            small
            testID={ids.owners}
            value={vm.ownerFilter}
          />
          <PersonChips
            chips={vm.chips}
            onChange={vm.onPersonChange}
            value={vm.person}
          />
          <RoutineFilter filter={vm.filter} hideTrigger testID={ids.filter} />
          <AlertsBlock compact vm={vm} />
          {vm.groups.map((group) => (
            <OverdueGroup compact group={group} key={group.key} vm={vm} />
          ))}
          {vm.empty ? <OverdueEmpty /> : null}
          <MissedSection compact vm={vm} />
        </OverdueGate>
      </View>
    </Screen>
  );
}

export default Compact;

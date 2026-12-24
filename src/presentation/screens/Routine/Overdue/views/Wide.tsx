import { View } from "react-native";

import {
  AdaptiveViewProps,
  Divider,
  IconButton,
  RuleCard,
  Screen,
  Text,
} from "@components";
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
const SCREEN_MAX_WIDTH = 1360;
const BACK_RADIUS = 12;

// "Web · Atrasadas": the back button with the title and the rule, the person chips and the routine filter, then the list
// (one card per person, the missed section) beside the alerts and the rule card.
function Wide({ vm }: AdaptiveViewProps<RoutineOverdueVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  return (
    <Screen
      maxWidth={SCREEN_MAX_WIDTH}
      overlay={
        <TodayToast
          onHide={vm.mutations.dismissToast}
          testIDs={{ toast: ids.toast, undo: ids.toastUndo }}
          toast={vm.mutations.toast}
        />
      }
      scroll
      testID={ids.screen}
    >
      <View style={styles.screen}>
        <View style={styles.header}>
          <IconButton
            accessibilityLabel={t("routines.overdue.back")}
            cornerRadius={BACK_RADIUS}
            name="chevron-left"
            onPress={vm.onBack}
            size={18}
            testID={ids.back}
            variant="outlined"
          />
          <View style={styles.headerText}>
            <Text.Display
              accessibilityRole="header"
              size={28}
              value={t("routines.overdue.title")}
              weight="800"
            />
            <Text.Caption
              size={13}
              tone="secondary"
              value={t("routines.overdue.subtitle")}
              weight="600"
            />
          </View>
        </View>
        <OverdueGate vm={vm}>
          <View style={styles.toolbar}>
            <OwnerChips
              chips={vm.ownerChips}
              onChange={vm.onOwnerChange}
              testID={ids.owners}
              value={vm.ownerFilter}
            />
            {vm.ownerChips.length > 0 ? (
              <View style={styles.divider}>
                <Divider vertical />
              </View>
            ) : null}
            <PersonChips
              chips={vm.chips}
              onChange={vm.onPersonChange}
              value={vm.person}
            />
            <View style={styles.divider}>
              <Divider vertical />
            </View>
            <RoutineFilter filter={vm.filter} testID={ids.filter} />
          </View>
          <View style={styles.layout}>
            <View style={styles.list}>
              {vm.groups.map((group) => (
                <OverdueGroup
                  compact={false}
                  group={group}
                  key={group.key}
                  vm={vm}
                />
              ))}
              {vm.empty ? <OverdueEmpty /> : null}
              <MissedSection compact={false} vm={vm} />
            </View>
            <View style={styles.side}>
              <AlertsBlock compact={false} vm={vm} />
              <RuleCard
                lines={[vm.ruleBody, vm.ruleSpecial]}
                testID={ids.rule}
                title={t("routines.overdue.rule.title")}
              />
            </View>
          </View>
        </OverdueGate>
      </View>
    </Screen>
  );
}

export default Wide;

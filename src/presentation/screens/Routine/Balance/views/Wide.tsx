import { View } from "react-native";

import { AdaptiveViewProps, ReadOnlyNotice, Screen } from "@components";
import { useTranslation } from "@presentation/i18n";
import SectionHeader from "@screens/Routine/Layout/components/SectionHeader";
import routineTestIds from "@screens/Routine/testIds";

import BalanceGate from "../components/BalanceGate";
import BalanceToast from "../components/BalanceToast";
import FamilyChips from "../components/FamilyChips";
import LoadList from "../components/LoadList";
import MemberTasksTable from "../components/MemberTasksTable";
import StatusCard from "../components/StatusCard";
import SuggestionsCard from "../components/SuggestionsCard";
import WeekNav from "../components/WeekNav";
import { BalanceVM } from "../hooks";
import useStyles from "../styles";

const ids = routineTestIds.balance;
const SCREEN_MAX_WIDTH = 1120;

// "Web · Divisão da semana": the title with the week arrows and "This week", the family chips, then two columns: the
// status, the load per person and the tasks of the chosen person | the suggestions (and the toast, as an overlay).
function Wide({ vm }: AdaptiveViewProps<BalanceVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const { ui } = vm;

  return (
    <Screen
      maxWidth={SCREEN_MAX_WIDTH}
      overlay={<BalanceToast onHide={vm.dismissToast} toast={vm.toast} />}
      scroll
      testID={ids.screen}
    >
      <View style={styles.screen}>
        <SectionHeader
          actions={
            <WeekNav
              canNext={vm.canNext}
              canPrev={vm.canPrev}
              compact={false}
              isCurrent={vm.isCurrentWeek}
              label={vm.weekLabel}
              onCurrent={vm.onCurrentWeek}
              onNext={vm.onNextWeek}
              onPrev={vm.onPrevWeek}
            />
          }
          section="balance"
        />
        <FamilyChips
          families={vm.families}
          familyId={vm.familyId}
          onChange={vm.onSelectFamily}
        />
        {ui?.readOnly ? (
          <ReadOnlyNotice
            message={t("routines.archived.readOnly")}
            testID={ids.readOnly}
          />
        ) : null}
        <BalanceGate vm={vm}>
          {ui ? (
            <View style={styles.columns}>
              <View style={styles.main}>
                {ui.status ? (
                  <StatusCard compact={false} status={ui.status} />
                ) : null}
                <LoadList
                  compact={false}
                  memberId={vm.memberId}
                  onSelect={vm.onSelectMember}
                  ui={ui}
                />
                <MemberTasksTable
                  person={ui.people.find((person) => person.id === vm.memberId)}
                />
              </View>
              {ui.showSuggestions ? (
                <View style={styles.side}>
                  <SuggestionsCard
                    compact={false}
                    disabled={vm.applying}
                    onApply={vm.apply}
                    ui={ui}
                  />
                </View>
              ) : null}
            </View>
          ) : null}
        </BalanceGate>
      </View>
    </Screen>
  );
}

export default Wide;

import { View } from "react-native";

import { AdaptiveViewProps, ReadOnlyNotice, Screen } from "@components";
import { useTranslation } from "@presentation/i18n";
import SectionHeader from "@screens/Routine/Layout/components/SectionHeader";
import routineTestIds from "@screens/Routine/testIds";

import BalanceGate from "../components/BalanceGate";
import BalanceToast from "../components/BalanceToast";
import FamilyChips from "../components/FamilyChips";
import LoadList from "../components/LoadList";
import MemberTasksSheet from "../components/MemberTasksSheet";
import StatusCard from "../components/StatusCard";
import SuggestionsCard from "../components/SuggestionsCard";
import WeekNav from "../components/WeekNav";
import { BalanceVM } from "../hooks";
import useStyles from "../styles";

const ids = routineTestIds.balance;

// "Celular · Divisão da semana": the title (it opens the sections sheet), the week row, the family chips, the status,
// the load per person (a tap opens the person's tasks in a sheet) and the suggestions.
function Compact({ vm }: AdaptiveViewProps<BalanceVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const { ui } = vm;

  return (
    <Screen
      overlay={<BalanceToast onHide={vm.dismissToast} toast={vm.toast} />}
      scroll
      testID={ids.screen}
    >
      <View style={styles.screen}>
        <SectionHeader section="balance" />
        <WeekNav
          canNext={vm.canNext}
          canPrev={vm.canPrev}
          compact
          isCurrent={vm.isCurrentWeek}
          label={vm.weekLabel}
          onCurrent={vm.onCurrentWeek}
          onNext={vm.onNextWeek}
          onPrev={vm.onPrevWeek}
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
            <>
              {ui.status ? <StatusCard compact status={ui.status} /> : null}
              <LoadList
                compact
                memberId={vm.memberId}
                onSelect={vm.onSelectMember}
                ui={ui}
              />
              <SuggestionsCard
                compact
                disabled={vm.applying}
                onApply={vm.apply}
                ui={ui}
              />
              <MemberTasksSheet
                onClose={vm.onSheetClose}
                person={ui.people.find(
                  (person) => person.id === vm.sheetMemberId,
                )}
              />
            </>
          ) : null}
        </BalanceGate>
      </View>
    </Screen>
  );
}

export default Compact;

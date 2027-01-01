import { View } from "react-native";

import {
  AdaptiveViewProps,
  Button,
  ReadOnlyNotice,
  Screen,
  Text,
} from "@components";
import { useTranslation } from "@presentation/i18n";
import SectionHeader from "@screens/Routine/Layout/components/SectionHeader";
import routineTestIds from "@screens/Routine/testIds";

import BalanceCards from "../components/BalanceCards";
import FamilyChips from "../components/FamilyChips";
import GoalCard from "../components/GoalCard";
import LedgerSection from "../components/LedgerBlock/LedgerSection";
import PointsGate from "../components/PointsGate";
import RequestsBlock from "../components/RequestsBlock";
import RewardsBlock from "../components/RewardsBlock";
import { PointsVM } from "../hooks";
import useStyles from "../styles";

const ids = routineTestIds.points;
const SCREEN_MAX_WIDTH = 1120;

// "Web · Pontos": the title with "+ New reward" and "Settings", the family chips, the balance cards, the goal, then two
// columns: requests and rewards | the statement of the month.
function Wide({ vm }: AdaptiveViewProps<PointsVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const { ui } = vm;
  const actions =
    ui?.enabled && !ui.readOnly ? (
      <>
        <Button.Outline
          label={t("routines.points.settings.open")}
          onPress={vm.onSettings}
          size="card"
          strong
          testID={ids.settings}
        />
        <Button.Primary
          label={t("routines.points.rewardForm.titleNew")}
          onPress={vm.onNewReward}
          size="card"
          strong
          testID={ids.rewardNew}
        />
      </>
    ) : undefined;

  return (
    <Screen maxWidth={SCREEN_MAX_WIDTH} scroll testID={ids.screen}>
      <View style={styles.screen}>
        <SectionHeader
          actions={actions}
          section="points"
          subtitle={
            vm.familyName
              ? t("routines.points.subtitle", { family: vm.familyName })
              : undefined
          }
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
        <PointsGate vm={vm}>
          {ui ? (
            <>
              {vm.errorKey ? (
                <Text.Caption tone="expense" value={t(vm.errorKey)} />
              ) : null}
              <BalanceCards compact={false} members={ui.members} />
              <GoalCard
                compact={false}
                goal={ui.goal}
                onEdit={vm.onEditGoal}
                readOnly={ui.readOnly}
              />
              <View style={styles.columns}>
                <View style={styles.main}>
                  <RequestsBlock
                    busy={vm.busy}
                    compact={false}
                    highlightedId={vm.highlightedRequestId}
                    onCancel={vm.onCancelRequest}
                    onConfirm={vm.onConfirmRequest}
                    onRefuse={vm.onRefuseRequest}
                    readOnly={ui.readOnly}
                    requests={ui.requests}
                  />
                  <RewardsBlock
                    compact={false}
                    onEdit={vm.onEditReward}
                    onRedeem={vm.onRedeem}
                    readOnly={ui.readOnly}
                    rewards={ui.rewards}
                  />
                </View>
                <View style={styles.side}>
                  <LedgerSection compact={false} familyId={vm.familyId} />
                </View>
              </View>
            </>
          ) : null}
        </PointsGate>
      </View>
    </Screen>
  );
}

export default Wide;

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
import PointsGate from "../components/PointsGate";
import RequestsBlock from "../components/RequestsBlock";
import RewardsBlock from "../components/RewardsBlock";
import { PointsVM } from "../hooks";
import useStyles from "../styles";

const ids = routineTestIds.points;

// "Celular · Pontos": the title (it opens the sections sheet), the family chips, the balance strip, the goal, the
// requests, the rewards (a tap asks) and the bottom bar "View statement" and "+ Reward".
function Compact({ vm }: AdaptiveViewProps<PointsVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const { ui } = vm;

  return (
    <Screen scroll testID={ids.screen}>
      <View style={styles.screen}>
        <SectionHeader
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
              <BalanceCards compact members={ui.members} />
              <GoalCard
                compact
                goal={ui.goal}
                onEdit={vm.onEditGoal}
                readOnly={ui.readOnly}
              />
              <RequestsBlock
                busy={vm.busy}
                compact
                highlightedId={vm.highlightedRequestId}
                onCancel={vm.onCancelRequest}
                onConfirm={vm.onConfirmRequest}
                onRefuse={vm.onRefuseRequest}
                readOnly={ui.readOnly}
                requests={ui.requests}
              />
              <RewardsBlock
                compact
                onEdit={vm.onEditReward}
                onRedeem={vm.onRedeem}
                readOnly={ui.readOnly}
                rewards={ui.rewards}
              />
              <View style={styles.actionRow}>
                <Button.Outline
                  fullWidth
                  label={t("routines.points.ledger.seeAll")}
                  onPress={vm.onOpenLedger}
                  size="cta"
                  strong
                  style={styles.fill}
                  testID={ids.ledgerLink}
                />
                {ui.readOnly ? null : (
                  <Button.Primary
                    fullWidth
                    label={t("routines.points.rewardForm.titleNew")}
                    onPress={vm.onNewReward}
                    size="cta"
                    strong
                    style={styles.fill}
                    testID={ids.rewardNew}
                  />
                )}
              </View>
              {ui.readOnly ? null : (
                <Button.Ghost
                  label={t("routines.points.settings.open")}
                  onPress={vm.onSettings}
                  testID={ids.settings}
                />
              )}
            </>
          ) : null}
        </PointsGate>
      </View>
    </Screen>
  );
}

export default Compact;

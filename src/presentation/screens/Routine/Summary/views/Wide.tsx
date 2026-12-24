import { View } from "react-native";

import { AdaptiveViewProps, Screen, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import SectionHeader from "@screens/Routine/Layout/components/SectionHeader";
import routineTestIds from "@screens/Routine/testIds";

import HighlightsCard from "../components/HighlightsCard";
import OverviewBlock from "../components/OverviewBlock";
import OwnerChips from "../components/OwnerChips";
import PeriodBar from "../components/PeriodBar";
import PersonCard from "../components/PersonCard";
import RoutineRows from "../components/RoutineRows";
import SummaryGate from "../components/SummaryGate";
import UnownedLine from "../components/UnownedLine";
import { RoutineSummaryVM } from "../hooks";
import styles from "../styles";

const ids = routineTestIds.summary;

// "Web · Resumo": the title and the owner chips, the period bar, the overview (four tiles and the chart), "By person" (a grid
// of cards and the "No fixed owner" line), then "By routine" and "Highlights" side by side.
function Wide({ vm }: AdaptiveViewProps<RoutineSummaryVM>) {
  const { t } = useTranslation();
  const model = vm.model;

  return (
    <Screen scroll testID={ids.screen}>
      <View style={styles.column}>
        <SectionHeader section="summary" />
        <OwnerChips vm={vm} />
        <SummaryGate vm={vm}>
          <PeriodBar vm={vm} />
          <OverviewBlock vm={vm} />
          <View style={styles.section}>
            <View style={styles.peopleHead}>
              <View style={styles.grow}>
                <Text.Heading
                  accessibilityRole="header"
                  size={16}
                  value={t("routines.summary.people.title")}
                  weight="800"
                />
              </View>
              <Text.Caption
                size={12}
                tone="secondary"
                value={t("routines.summary.people.hint")}
                weight="700"
              />
            </View>
            <View style={styles.grid}>
              {model?.people.map((card) => (
                <PersonCard
                  card={card}
                  fairShare={model.report.fairShare}
                  key={card.userKey}
                  onPress={() => vm.onPerson(card)}
                />
              ))}
            </View>
            {model?.unowned ? (
              <UnownedLine
                body={model.unowned.body}
                count={model.unowned.count}
              />
            ) : null}
          </View>
          <View style={styles.bottom}>
            <View style={styles.routines}>
              <RoutineRows
                onPress={vm.onRoutine}
                rows={model?.routineRows ?? []}
              />
            </View>
            <View style={styles.highlights}>
              <HighlightsCard vm={vm} />
            </View>
          </View>
        </SummaryGate>
      </View>
    </Screen>
  );
}

export default Wide;

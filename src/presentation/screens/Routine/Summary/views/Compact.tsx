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

// "Celular · Resumo do mês": the same order in one column, the tiles 2 x 2, the chart with 130 px of plot, the cards stacked.
function Compact({ vm }: AdaptiveViewProps<RoutineSummaryVM>) {
  const { t } = useTranslation();
  const model = vm.model;

  return (
    <Screen scroll testID={ids.screen}>
      <View style={styles.columnCompact}>
        <SectionHeader section="summary" />
        <OwnerChips compact vm={vm} />
        <SummaryGate vm={vm}>
          <PeriodBar compact vm={vm} />
          <OverviewBlock compact vm={vm} />
          <Text.Heading
            accessibilityRole="header"
            size={15}
            value={t("routines.summary.people.title")}
            weight="800"
          />
          {model?.people.map((card) => (
            <PersonCard
              card={card}
              compact
              fairShare={model.report.fairShare}
              key={card.userKey}
              onPress={() => vm.onPerson(card)}
            />
          ))}
          {model?.unowned ? (
            <UnownedLine
              body={model.unowned.body}
              compact
              count={model.unowned.count}
            />
          ) : null}
          <RoutineRows
            compact
            onPress={vm.onRoutine}
            rows={model?.routineRows ?? []}
          />
          <HighlightsCard compact vm={vm} />
        </SummaryGate>
      </View>
    </Screen>
  );
}

export default Compact;

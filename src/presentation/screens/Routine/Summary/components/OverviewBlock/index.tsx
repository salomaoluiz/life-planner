import { View } from "react-native";

import {
  LegendKey,
  NoteBox,
  NumberTile,
  StackedColumns,
  SurfaceBlock,
  Text,
} from "@components";
import { useTranslation } from "@presentation/i18n";
import { RoutineSummaryVM } from "@screens/Routine/Summary/hooks";
import styles from "@screens/Routine/Summary/styles";
import routineTestIds from "@screens/Routine/testIds";

export interface OverviewBlockProps {
  compact?: boolean;
  vm: RoutineSummaryVM;
}

const ids = routineTestIds.summary;
const CHART = {
  compact: { gap: 10, height: 130, scaleHeight: 100 },
  wide: { gap: 12, height: 170, maxBarWidth: 56, scaleHeight: 130 },
};

// "Visão geral da família": four tiles (Completion, Done, Missed, Skipped) and the done × missed chart. The tiles are the kit
// `NumberTile` (regular on the web, tight 2 x 2 on the phone); the chart is `StackedColumns` with dashed missed segments, the
// label above each bar and the text alternative.
function OverviewBlock({ compact, vm }: OverviewBlockProps) {
  const { t } = useTranslation();
  const model = vm.model;

  if (!model) {
    return null;
  }

  const { tiles } = model;
  const chart = model.chartFor(!!compact);
  const density = compact ? "tight" : "regular";
  function tile(
    id: string,
    title: string,
    tone: "expense" | "income" | "muted",
    data: { caption?: string; value: string },
  ) {
    return (
      <View key={id} style={compact ? styles.tileCompact : styles.tile}>
        <NumberTile
          caption={data.caption}
          density={density}
          testID={id}
          title={title}
          tone={tone}
          value={data.value}
        />
      </View>
    );
  }

  return (
    <SurfaceBlock
      gap={compact ? 12 : 16}
      variant={compact ? "summaryPhone" : "web"}
    >
      <Text.Heading
        accessibilityRole="header"
        size={compact ? 15 : 16}
        value={model.heading}
        weight="800"
      />
      <View style={compact ? styles.tileGridCompact : styles.tileGrid}>
        {tile(
          ids.overviewRate,
          t("routines.summary.overview.rate"),
          "income",
          tiles.rate,
        )}
        {tile(
          ids.overviewDone,
          t("routines.summary.overview.done"),
          "muted",
          tiles.done,
        )}
        {tile(
          ids.overviewMissed,
          t("routines.summary.overview.missed"),
          "expense",
          tiles.missed,
        )}
        {tile(
          ids.overviewSkipped,
          t("routines.summary.overview.skipped"),
          "muted",
          tiles.skipped,
        )}
      </View>
      {model.states.nothingClosed ? (
        <NoteBox
          testID={ids.nothingClosed}
          text={t("routines.summary.empty.nothingClosed")}
          variant="state"
        />
      ) : null}
      <View style={styles.chart}>
        <View style={styles.chartHead}>
          <View style={styles.grow}>
            <Text.Caption
              size={13}
              tone="primary"
              value={chart.title}
              weight="800"
            />
          </View>
          {compact ? null : (
            <View style={styles.legend}>
              <LegendKey
                kind="summaryDone"
                label={t("routines.summary.chart.done")}
              />
              <LegendKey
                kind="summaryMissed"
                label={t("routines.summary.chart.missed")}
              />
            </View>
          )}
        </View>
        <StackedColumns
          accessibilityLabel={chart.accessibilityLabel}
          columns={chart.columns}
          {...(compact ? CHART.compact : CHART.wide)}
          testID={ids.chart}
        />
      </View>
    </SurfaceBlock>
  );
}

export default OverviewBlock;

import { View } from "react-native";

import {
  Badge,
  ColorDot,
  Divider,
  IconTile,
  MarkerBar,
  SurfaceBlock,
  Text,
  Touchable,
} from "@components";
import { useTranslation } from "@presentation/i18n";
import { SummaryRoutineRow } from "@screens/Routine/Summary/models/RoutineSummaryUIModel";
import styles from "@screens/Routine/Summary/styles";
import routineTestIds from "@screens/Routine/testIds";

export interface RoutineRowsProps {
  compact?: boolean;
  onPress: (id: string) => void;
  rows: SummaryRoutineRow[];
}

const ids = routineTestIds.summary;

// FR 18: "By routine", one row per routine with a closed occurrence (archived ones tagged), ordered by name as the API sends:
// the tile, the name, the rate bar in the colour of the routine, the rate and "N missed". A tap opens the routine detail.
function RoutineRows({ compact, onPress, rows }: RoutineRowsProps) {
  const { t } = useTranslation();

  return (
    <SurfaceBlock gap={10} variant={compact ? "summaryPhone" : "web"}>
      <Text.Heading
        accessibilityRole="header"
        size={compact ? 15 : 16}
        value={t("routines.summary.routines.title")}
        weight="800"
      />
      {rows.map((row) =>
        compact ? (
          <Touchable
            accessibilityLabel={`${row.name}, ${row.rate}, ${row.missed}`}
            accessibilityRole="button"
            key={row.id}
            onPress={() => onPress(row.id)}
            testID={ids.routine(row.id)}
          >
            <View style={styles.routineRowCompact}>
              <View style={styles.routineTop}>
                <ColorDot color={row.tint} size={10} />
                <View style={styles.grow}>
                  <Text.BodyStrong
                    numberOfLines={1}
                    size={14}
                    value={row.name}
                    weight="800"
                  />
                </View>
                <Text.BodyStrong size={14} value={row.rate} weight="800" />
                <Text.Caption
                  size={12}
                  tone="expense"
                  value={row.missed}
                  weight="700"
                />
              </View>
              <MarkerBar
                color={row.tint}
                fillRatio={row.ratio}
                height={8}
                label={`${row.name} ${row.rate}`}
              />
            </View>
          </Touchable>
        ) : (
          <View key={row.id}>
            <Divider />
            <Touchable
              accessibilityLabel={`${row.name}, ${row.rate}, ${row.missed}`}
              accessibilityRole="button"
              onPress={() => onPress(row.id)}
              testID={ids.routine(row.id)}
            >
              <View style={styles.routineRow}>
                <IconTile
                  color={row.tint}
                  cornerRadius={10}
                  diameter={32}
                  glyphSize={16}
                  name={row.icon}
                />
                <View style={styles.routineName}>
                  <Text.BodyStrong
                    numberOfLines={1}
                    size={14}
                    value={row.name}
                    weight="800"
                  />
                  {row.archived ? (
                    <Badge
                      label={row.archived}
                      size="tagCompact"
                      tone="neutral"
                    />
                  ) : null}
                  {row.owner ? (
                    <Text.Caption
                      size={11}
                      tone="secondary"
                      value={row.owner}
                      weight="700"
                    />
                  ) : null}
                </View>
                <View style={styles.grow}>
                  <MarkerBar
                    color={row.tint}
                    fillRatio={row.ratio}
                    height={10}
                    label={`${row.name} ${row.rate}`}
                  />
                </View>
                <View style={styles.routineRate}>
                  <Text.BodyStrong
                    align="right"
                    size={14}
                    value={row.rate}
                    weight="800"
                  />
                </View>
                <View style={styles.routineMissed}>
                  <Text.Caption
                    align="right"
                    size={12}
                    tone="expense"
                    value={row.missed}
                    weight="700"
                  />
                </View>
              </View>
            </Touchable>
          </View>
        ),
      )}
    </SurfaceBlock>
  );
}

export default RoutineRows;

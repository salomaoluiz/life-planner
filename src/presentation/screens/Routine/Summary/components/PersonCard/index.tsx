import { View } from "react-native";

import {
  Avatar,
  MarkerBar,
  StatMini,
  SurfaceBlock,
  Text,
  Touchable,
} from "@components";
import { useTranslation } from "@presentation/i18n";
import { SummaryPersonCard } from "@screens/Routine/Summary/models/RoutineSummaryUIModel";
import styles from "@screens/Routine/Summary/styles";
import routineTestIds from "@screens/Routine/testIds";

export interface PersonCardProps {
  card: SummaryPersonCard;
  compact?: boolean;
  fairShare: null | number;
  onPress: () => void;
}

const ids = routineTestIds.summary;
const CARD_RADIUS = 18;

// One person: avatar, name and the completion on their own turns, the counts, the load done against the fair share and the
// covering lines. A link to the occurrences (full accessible label). No position, medal or colour scale (FR 13).
function PersonCard({ card, compact, fairShare, onPress }: PersonCardProps) {
  const { t } = useTranslation();
  const key = card.userKey;
  const loadLabel = card.loadText ?? "";
  const bar =
    card.loadRatio === undefined ? null : (
      <MarkerBar
        fillRatio={card.loadRatio}
        height={10}
        label={loadLabel}
        markerRatio={card.fairRatio}
        testID={`${ids.personLoad(key)}-bar`}
        tone={card.tone}
      />
    );
  const head = (
    <View style={styles.cardHead}>
      <Avatar
        diameter={compact ? 32 : 36}
        initialSize={compact ? 13 : 14}
        name={card.name}
        solid={card.tone}
      />
      <View style={styles.grow}>
        <Text.Heading
          numberOfLines={1}
          size={compact ? 15 : 16}
          value={card.name}
          weight="800"
        />
      </View>
      <Text.Display
        size={compact ? 22 : 24}
        testID={ids.personRate(key)}
        value={card.rate}
        weight="800"
      />
    </View>
  );

  return (
    <View style={compact ? undefined : styles.card}>
      <Touchable
        accessibilityLabel={card.aria}
        accessibilityRole="link"
        focusRadius={CARD_RADIUS}
        minTouchTarget={false}
        onPress={onPress}
        testID={ids.person(key)}
      >
        <SurfaceBlock
          gap={compact ? 10 : 12}
          variant={compact ? "cardPhone" : "card"}
        >
          {head}
          {compact ? (
            <Text.Caption
              size={13}
              tone="secondary"
              value={[
                `${t("routines.summary.person.done")} ${card.done}`,
                `${t("routines.summary.person.skipped")} ${card.skipped}`,
                `${t("routines.summary.person.missed")} ${card.missed}`,
              ].join(" · ")}
              weight="700"
            />
          ) : (
            <View style={styles.mini}>
              <StatMini
                label={t("routines.summary.person.done")}
                testID={ids.personDone(key)}
                value={card.done}
              />
              <StatMini
                label={t("routines.summary.person.skipped")}
                testID={ids.personSkipped(key)}
                value={card.skipped}
              />
              <StatMini
                label={t("routines.summary.person.missed")}
                testID={ids.personMissed(key)}
                tone="expense"
                value={card.missed}
              />
            </View>
          )}
          {card.loadText ? (
            <View style={styles.group}>
              {compact ? null : (
                <View style={styles.rowBetween}>
                  <Text.Caption
                    size={12}
                    tone="secondary"
                    value={t("routines.summary.person.load")}
                    weight="700"
                  />
                  <Text.Caption
                    size={12}
                    testID={ids.personLoad(key)}
                    tone="secondary"
                    value={card.loadText}
                    weight="700"
                  />
                </View>
              )}
              {bar}
              {compact || fairShare === null ? null : (
                <Text.Caption
                  size={11}
                  tone="secondary"
                  value={t("routines.summary.person.fairShare", {
                    value: `~${fairShare}`,
                  })}
                  weight="600"
                />
              )}
            </View>
          ) : null}
          {card.covered ? (
            <View style={styles.alertRow}>
              <Text.Caption
                size={12}
                testID={ids.personCovered(key)}
                tone="secondary"
                value={
                  compact
                    ? [card.loadText, card.covered, card.coveredBy]
                        .filter(Boolean)
                        .join(" · ")
                    : card.covered
                }
                weight="600"
              />
              {compact ? null : (
                <Text.Caption
                  size={12}
                  testID={ids.personCoveredBy(key)}
                  tone="secondary"
                  value={card.coveredBy ?? ""}
                  weight="600"
                />
              )}
            </View>
          ) : null}
        </SurfaceBlock>
      </Touchable>
    </View>
  );
}

export default PersonCard;

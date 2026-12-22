import { View } from "react-native";

import { Badge, Card, IconTile, ProgressBar, Text } from "@components";
import { TripGoalCardEntity } from "@domain/entities/financial/GoalEntity";
import { useTranslation } from "@presentation/i18n";

import {
  formatMoney,
  percentText,
  shortMonthText,
  TRIP_STATE_KEYS,
  TRIP_STATE_TONES,
} from "../models/goalFormat";
import useStyles from "../styles";
import goalsTestIds from "../testIds";

interface Props {
  languageTag: string;
  onPress: (tripId: string) => void;
  trip: TripGoalCardEntity;
}

// Spec 168 FR 22: a trip savings goal (161), read-only; tapping opens the trip.
function TripGoalCard({ languageTag, onPress, trip }: Props) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const saved = t("financial.goals.savedOf", {
    percent: percentText(trip.percentBp),
    saved: formatMoney(trip.saved, languageTag),
    target: formatMoney(trip.target, languageTag),
  });

  return (
    <View style={styles.card}>
      <Card
        accessibilityLabel={t("financial.goals.tripCard", {
          name: trip.tripName,
        })}
        onPress={() => onPress(trip.tripId)}
        testID={goalsTestIds.tripCard(trip.tripId)}
      >
        <View style={styles.cardBody}>
          <View style={styles.cardHeader}>
            <IconTile
              color={trip.color ?? undefined}
              name={trip.icon ?? "airplane"}
              tone="accent"
            />
            <View style={styles.cardHeaderText}>
              <Text.Heading
                value={t("financial.goals.tripCard", { name: trip.tripName })}
              />
              <Text.Caption
                tone="secondary"
                value={t("financial.goals.tripMeta")}
              />
            </View>
            <Badge
              label={t(TRIP_STATE_KEYS[trip.state])}
              tone={TRIP_STATE_TONES[trip.state]}
            />
          </View>
          <Text.Body value={saved} />
          <ProgressBar
            accessibilityLabel={saved}
            progress={trip.percentBp / 10000}
          />
          <View style={styles.cardFooter}>
            <Text.Caption
              tone="secondary"
              value={t("financial.goals.tripDeadline", {
                month: shortMonthText(trip.deadline, languageTag),
              })}
            />
            <Text.Caption
              tone="secondary"
              value={t("financial.goals.tripPerMonth", {
                amount: formatMoney(trip.perMonth, languageTag),
              })}
            />
          </View>
        </View>
      </Card>
    </View>
  );
}

export type { Props as TripGoalCardProps };
export default TripGoalCard;

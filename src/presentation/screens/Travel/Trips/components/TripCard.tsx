import { View } from "react-native";

import { Badge, Card, IconTile, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import countdownText from "@screens/Travel/models/countdownText";
import TripUIModel from "@screens/Travel/models/TripUIModel";
import travelTestIds from "@screens/Travel/testIds";

import useStyles from "../styles";

export interface TripCardProps {
  // The phone shows a compact row, the wide layout a card with a cover band.
  compact: boolean;
  model: TripUIModel;
  onPress: (id: string) => void;
  showOwnerChip: boolean;
}

// Spec 143 FR 22: cover, name, status badge (and Family / Personal when more than one owner is read), destinations,
// dates, currency, countdown and the traveler count.
function TripCard({ compact, model, onPress, showOwnerChip }: TripCardProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const countdown = countdownText(model.countdown, t);
  const dates = [model.dateLine, model.currency].filter(Boolean).join(" · ");
  const travelers = t(pluralKey("travel.list.travelers", model.travelerCount), {
    count: model.travelerCount,
  });
  const ownerChip = showOwnerChip
    ? t(model.isFamily ? "travel.badge.family" : "travel.badge.personal")
    : undefined;
  const badges = (
    <>
      <Badge label={t(model.statusKey)} tone="accent" />
      {model.badgeKey ? (
        <Badge label={t(model.badgeKey)} tone="warning" />
      ) : null}
    </>
  );

  if (compact) {
    return (
      <Card
        accessibilityLabel={model.name}
        onPress={() => onPress(model.id)}
        padding="sm"
        testID={travelTestIds.list.trip(model.id)}
      >
        <View style={styles.row}>
          <IconTile color={model.color} name={model.icon} size="md" />
          <View style={styles.rowText}>
            <Text.BodyStrong numberOfLines={1} value={model.name} />
            <Text.Caption numberOfLines={1} tone="secondary" value={dates} />
            {model.badgeKey ? (
              <Badge label={t(model.badgeKey)} tone="warning" />
            ) : null}
          </View>
          <Text.Caption tone="secondary" value={countdown} />
        </View>
      </Card>
    );
  }

  return (
    <Card
      accessibilityLabel={model.name}
      onPress={() => onPress(model.id)}
      padding="none"
      testID={travelTestIds.list.trip(model.id)}
    >
      <View style={styles.cardCover}>
        <IconTile color={model.color} name={model.icon} size="lg" />
      </View>
      <View style={styles.cardBody}>
        <View style={styles.cardTitleRow}>
          <Text.BodyStrong numberOfLines={2} value={model.name} />
          <View>{badges}</View>
        </View>
        <Text.Caption tone="secondary" value={model.destinationsLine} />
        <Text.Caption tone="secondary" value={dates} />
        <View style={styles.cardFooter}>
          <Text.BodyStrong value={countdown} />
          <Text.Caption
            tone="secondary"
            value={[ownerChip, travelers].filter(Boolean).join(" · ")}
          />
        </View>
      </View>
    </Card>
  );
}

export default TripCard;

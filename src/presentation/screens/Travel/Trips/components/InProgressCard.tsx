import { View } from "react-native";

import { Badge, Card, IconTile, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import countdownText from "@screens/Travel/models/countdownText";
import TripUIModel from "@screens/Travel/models/TripUIModel";
import travelTestIds from "@screens/Travel/testIds";

import useStyles from "../styles";

export interface InProgressCardProps {
  model: TripUIModel;
  onPress: (id: string) => void;
  showOwnerChip: boolean;
}

// Spec 143 FR 21: the trips in progress are highlighted cards at the top of the list.
function InProgressCard({
  model,
  onPress,
  showOwnerChip,
}: InProgressCardProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  return (
    <Card
      accent
      accessibilityLabel={model.name}
      onPress={() => onPress(model.id)}
      testID={travelTestIds.list.trip(model.id)}
    >
      <View style={styles.highlight}>
        <IconTile color={model.color} name={model.icon} size="lg" />
        <View style={styles.highlightText}>
          <View style={styles.titleLine}>
            <Text.Heading numberOfLines={1} value={model.name} />
            <Badge label={t(model.statusKey)} tone="income" />
            {showOwnerChip ? (
              <Badge
                label={t(
                  model.isFamily
                    ? "travel.badge.family"
                    : "travel.badge.personal",
                )}
              />
            ) : null}
            {model.badgeKey ? (
              <Badge label={t(model.badgeKey)} tone="warning" />
            ) : null}
          </View>
          <Text.Caption
            tone="secondary"
            value={`${model.destinationsLine} · ${model.dateLine} · ${countdownText(model.countdown, t)}`}
          />
        </View>
      </View>
    </Card>
  );
}

export default InProgressCard;

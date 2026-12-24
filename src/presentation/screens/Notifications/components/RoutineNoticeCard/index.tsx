import { View } from "react-native";

import { Badge, Button, Card, IconTile, Text } from "@components";
import { RoutineCardUI } from "@screens/Notifications/models/routineNoticeCard";

import useStyles from "./styles";

interface RoutineNoticeCardProps {
  actionTestID?: string;
  card: RoutineCardUI;
  isUnread: boolean;
  onAction: (route: string) => void;
  onPress: () => void;
  testID?: string;
  time: string;
}

// Spec 180 section 8 (artboard "Web · Central de avisos com Rotinas"): the card of a routine notice: a tone tile, the
// badge and time, the title, the body (one line per item) and the action that opens the routine screen.
function RoutineNoticeCard(props: RoutineNoticeCardProps) {
  const { styles } = useStyles();
  const { card } = props;

  return (
    <Card
      accessibilityLabel={card.title}
      borderWidth={props.isUnread ? 1.5 : 1}
      cornerRadius={18}
      onPress={props.onPress}
      padding="none"
      softAccent={props.isUnread}
      testID={props.testID}
    >
      <View style={styles.root}>
        <IconTile
          cornerRadius={14}
          diameter={44}
          glyphSize={22}
          name="bell-outline"
          tone={card.tone}
        />
        <View style={styles.text}>
          <View style={styles.badgeLine}>
            <Badge label={card.badge} size="notice" tone={card.tone} />
            <Text.Caption size={12} value={props.time} weight="700" />
          </View>
          <Text.Body size={16} value={card.title} weight="800" />
          <Text.Body
            lineHeight={20}
            size={13}
            tone="primary"
            value={card.body}
            weight="600"
          />
        </View>
        <Button.Outline
          label={card.action}
          onPress={() => props.onAction(card.actionRoute)}
          size="slim"
          strong
          testID={props.actionTestID}
        />
      </View>
    </Card>
  );
}

export default RoutineNoticeCard;

import { View } from "react-native";

import { Badge, Button, IconTile, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import { TravelCardHead } from "@screens/Home/models/TravelHomeUIModel";

import useStyles from "./styles";

interface Props {
  head: TravelCardHead;
  onDismiss?: () => void;
  // The line under the name: "Day D of T · city" on a card in progress, the destinations and dates elsewhere.
  subtitle?: string;
  testIDs?: { dismiss: string };
}

// The cover (color + icon), name, destinations, dates and status chip every card of the Home trip section starts with.
function CardHead({ head, onDismiss, subtitle, testIDs }: Props) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  return (
    <View style={styles.headTop}>
      <IconTile color={head.color} name={head.icon} size="md" />
      <View style={styles.headTexts}>
        <View style={styles.statusRow}>
          <Text.BodyStrong numberOfLines={1} value={head.name} />
          <Badge label={t(head.statusKey)} tone="accent" />
        </View>
        <Text.Caption
          numberOfLines={1}
          tone="secondary"
          value={
            subtitle ??
            [head.destinations, head.dates].filter(Boolean).join(" · ")
          }
        />
      </View>
      {onDismiss ? (
        <Button.Ghost
          icon="close"
          label={t("home.travel.dismiss")}
          onPress={onDismiss}
          testID={testIDs?.dismiss}
        />
      ) : null}
    </View>
  );
}

export default CardHead;

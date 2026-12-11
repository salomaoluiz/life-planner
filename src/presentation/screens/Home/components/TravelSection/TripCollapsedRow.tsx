import { View } from "react-native";

import { Button, Card, IconTile, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import {
  TravelCardHead,
  TravelText,
} from "@screens/Home/models/TravelHomeUIModel";
import homeTestIds from "@screens/Home/testIds";

import useStyles from "./styles";

interface Props {
  head: TravelCardHead;
  onOpen: (id: string) => void;
  summary: TravelText;
}

// Spec 154 FR 17: on the phone, the second card collapses to a row next to a card in progress.
function TripCollapsedRow({ head, onOpen, summary }: Props) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  return (
    <Card padding="sm" testID={homeTestIds.travelCollapsed}>
      <View style={styles.headTop}>
        <IconTile color={head.color} name={head.icon} size="md" />
        <View style={styles.headTexts}>
          <Text.BodyStrong numberOfLines={1} value={head.name} />
          <Text.Caption
            numberOfLines={1}
            tone="secondary"
            value={t(summary.key, summary.params)}
          />
        </View>
        <Button.Ghost
          label={t("home.travel.open")}
          onPress={() => onOpen(head.id)}
        />
      </View>
    </Card>
  );
}

export default TripCollapsedRow;

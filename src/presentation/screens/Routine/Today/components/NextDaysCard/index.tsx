import { View } from "react-native";

import { Button, Card, IconTile, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

import useStyles from "./styles";

export interface NextDayItem {
  dueDate: string;
  // "Tue 22 · Morning".
  label: string;
  name: string;
  readOnly: boolean;
  routineColor: string;
  routineIcon: string;
  taskId: string;
}

export interface NextDaysCardProps {
  // Phone: the list inside the collapsible row (no card, no title, no hint).
  bare?: boolean;
  items: NextDayItem[];
  onDoNow: (item: NextDayItem) => void;
  title: string;
}

const ids = routineTestIds.today;

// Spec 174 FR 25: the pending occurrences of the next days, each with "Do it now" (= done ahead as the user).
function NextDaysCard(props: NextDaysCardProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const list = (
    <View style={styles.list}>
      {props.items.map((item) => (
        <View
          key={`${item.taskId}.${item.dueDate}`}
          style={styles.root}
          testID={ids.row(item.taskId, item.dueDate)}
        >
          <IconTile
            color={item.routineColor}
            name={item.routineIcon}
            size="md"
          />
          <View style={styles.body}>
            <Text.BodyStrong numberOfLines={2} value={item.name} />
            <Text.Caption tone="secondary" value={item.label} />
          </View>
          {item.readOnly ? null : (
            <Button.Secondary
              label={t("routines.today.doNow")}
              onPress={() => props.onDoNow(item)}
              testID={ids.doNow(item.taskId, item.dueDate)}
            />
          )}
        </View>
      ))}
    </View>
  );

  if (props.bare) {
    return (
      <View style={styles.list}>
        {list}
        <Text.Caption tone="secondary" value={t("routines.today.nextHint")} />
      </View>
    );
  }

  return (
    <Card padding="md" testID={ids.nextCard}>
      <View style={styles.list}>
        <Text.BodyStrong value={props.title} />
        {list}
        <Text.Caption tone="secondary" value={t("routines.today.nextHint")} />
      </View>
    </Card>
  );
}

export default NextDaysCard;

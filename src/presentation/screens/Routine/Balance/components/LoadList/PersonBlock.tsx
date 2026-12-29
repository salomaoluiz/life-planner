import { View } from "react-native";

import { Avatar, MarkerBar, Text, Touchable } from "@components";
import { useTranslation } from "@presentation/i18n";
import { PersonUI } from "@screens/Routine/Balance/models/BalanceUIModel";
import useStyles from "@screens/Routine/Balance/styles";
import routineTestIds from "@screens/Routine/testIds";

export interface PersonBlockProps {
  meanRatio: number;
  onPress: (id: string) => void;
  person: PersonUI;
  showDone: boolean;
  showPlanned: boolean;
}

const ids = routineTestIds.balance;
const BAR_HEIGHT = 10;

// "Celular · Divisão da semana": avatar, name and points, the planned bar (10 px, the average tick) and the text line
// "done so far: N pts · N tasks" (no thin bar on the phone). A tap opens the person's tasks in a sheet.
function PersonBlock(props: PersonBlockProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const { person } = props;
  const points = props.showPlanned ? person.planned : person.done;
  const line = t(
    person.tasks.length === 1
      ? "routines.balance.doneSoFar_one"
      : "routines.balance.doneSoFar_other",
    { count: person.tasks.length, points: person.done },
  );

  return (
    <Touchable
      accessibilityLabel={person.barA11y}
      accessibilityRole="button"
      onPress={() => props.onPress(person.id)}
      style={styles.bars}
      testID={ids.member(person.id)}
    >
      <View style={styles.blockHead}>
        <Avatar name={person.name} photoUrl={person.photoUrl} size="xs" />
        <View style={styles.fill}>
          <Text.BodyStrong numberOfLines={1} value={person.name} />
        </View>
        <Text.BodyStrong value={t("routines.balance.points", { points })} />
      </View>
      {props.showPlanned ? (
        <MarkerBar
          fillRatio={person.plannedRatio}
          height={BAR_HEIGHT}
          label={person.barA11y}
          markerRatio={props.meanRatio}
        />
      ) : (
        <MarkerBar
          fillRatio={person.doneRatio}
          height={BAR_HEIGHT}
          label={person.doneText}
          tone="done"
        />
      )}
      {props.showDone ? (
        <Text.Caption tone="income" value={line} />
      ) : (
        <Text.Caption tone="secondary" value={person.countLabel} />
      )}
    </Touchable>
  );
}

export default PersonBlock;

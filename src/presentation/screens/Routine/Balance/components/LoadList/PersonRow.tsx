import { View } from "react-native";

import { Avatar, Card, MarkerBar, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import { PersonUI } from "@screens/Routine/Balance/models/BalanceUIModel";
import useStyles, { WEB } from "@screens/Routine/Balance/styles";
import routineTestIds from "@screens/Routine/testIds";

export interface PersonRowProps {
  meanRatio: number;
  onPress: (id: string) => void;
  person: PersonUI;
  selected: boolean;
  showDone: boolean;
  showPlanned: boolean;
}

const ids = routineTestIds.balance;
const PLANNED_HEIGHT = 12;
const DONE_HEIGHT = 6;

// "Web · Divisão da semana": avatar 36, name, planned pts and task count, the planned bar with the average tick and
// the thin done bar with "done: N pts". A past week shows the done bar alone, a future week the planned bar alone.
function PersonRow(props: PersonRowProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const { person } = props;
  const points = props.showPlanned ? person.planned : person.done;

  return (
    <Card
      accessibilityLabel={person.barA11y}
      cornerRadius={WEB.rowRadius}
      onPress={() => props.onPress(person.id)}
      padding="sm"
      selected={props.selected}
      testID={ids.member(person.id)}
      tone={props.selected ? "accent" : undefined}
    >
      <View style={styles.person}>
        <Avatar name={person.name} photoUrl={person.photoUrl} size="sm" />
        <View style={styles.rowText}>
          <View style={styles.nameRow}>
            <View style={styles.fill}>
              <Text.BodyStrong numberOfLines={1} value={person.name} />
            </View>
            <Text.BodyStrong value={t("routines.balance.points", { points })} />
            <Text.Caption tone="secondary" value={person.countLabel} />
          </View>
          {props.showPlanned ? (
            <MarkerBar
              fillRatio={person.plannedRatio}
              height={PLANNED_HEIGHT}
              label={person.barA11y}
              markerRatio={props.meanRatio}
            />
          ) : (
            <MarkerBar
              fillRatio={person.doneRatio}
              height={PLANNED_HEIGHT}
              label={person.doneText}
              tone="done"
            />
          )}
          {props.showPlanned && props.showDone ? (
            <View style={styles.done}>
              <View style={styles.fill}>
                <MarkerBar
                  fillRatio={person.doneRatio}
                  height={DONE_HEIGHT}
                  label={person.doneText}
                  tone="done"
                />
              </View>
              <View style={styles.doneText}>
                <Text.Caption
                  align="right"
                  tone="income"
                  value={person.doneText}
                />
              </View>
            </View>
          ) : null}
        </View>
      </View>
    </Card>
  );
}

export default PersonRow;

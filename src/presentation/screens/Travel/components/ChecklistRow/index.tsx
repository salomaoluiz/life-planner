import { View } from "react-native";

import { Badge, Checkbox, ColorDot, ListItem } from "@components";
import {
  ChecklistItem,
  ChecklistLookups,
  ChecklistState,
} from "@domain/entities/travel/TripChecklistEntities";
import { CHECKLIST_GROUP_META } from "@presentation/constants/checklistColors";
import { useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import {
  doneText,
  dueBadge,
  subtitleParts,
} from "@screens/Travel/models/checklistModel";

import useStyles from "./styles";

export interface ChecklistRowProps {
  canWrite: boolean;
  item: ChecklistItem;
  // The row was just ticked here: "Done just now · you" until the next read.
  justDone?: boolean;
  languageTag: string;
  lookups?: ChecklistLookups;
  onPress?: () => void;
  onToggle: () => void;
  // The group name leads the subtitle on the detail section (the screen has the group as a heading).
  showGroup?: boolean;
  testID?: string;
  today: string;
  toggleTestID?: string;
  userId?: string;
}

// Spec 155 FR 17, 18: a tick box (44 px target), the title, "<group> · <responsible> · <N days before>" and the
// state badge, or "Done by <name> · <date>" on a done item.
function ChecklistRow(props: ChecklistRowProps) {
  const { item } = props;
  const { t } = useTranslation();
  const { styles } = useStyles();
  const done = item.state === ChecklistState.DONE;
  const parts = subtitleParts(item, props.lookups);
  const doneLine = doneText(
    item,
    props.lookups,
    props.userId,
    props.today,
    props.languageTag,
  );
  const days =
    item.daysBefore === undefined
      ? t("travel.checklist.state.NO_DEADLINE")
      : t(pluralKey("travel.checklist.daysBefore", item.daysBefore), {
          days: item.daysBefore,
        });
  const pending = [
    props.showGroup ? t(`travel.checklist.group.${parts.group}`) : undefined,
    parts.responsible,
    days,
  ]
    .filter(Boolean)
    .join(" · ");
  const doneKey = props.justDone
    ? "travel.checklist.doneJustNow"
    : doneLine.key;

  function renderBadge() {
    if (done) {
      return null;
    }

    const badge = dueBadge(item, props.today, props.languageTag);
    const label =
      badge.label ?? (badge.text ? t(badge.text.key, badge.text.params) : "");

    return <Badge label={label} tone={badge.tone} />;
  }

  // The tick box sits beside the row, not inside its pressable: a press on the box never reaches the row.
  return (
    <View style={styles.row}>
      <View style={styles.leading}>
        <Checkbox
          checked={done}
          disabled={!props.canWrite}
          hideLabel
          label={t(done ? "travel.checklist.unmark" : "travel.checklist.mark", {
            title: item.title,
          })}
          onChange={props.onToggle}
          testID={props.toggleTestID}
        />
        {props.showGroup ? (
          <ColorDot color={CHECKLIST_GROUP_META[item.group].color} />
        ) : null}
      </View>
      <View style={styles.body}>
        <ListItem
          divider
          onPress={props.onPress}
          strikethrough={done}
          subtitle={done ? t(doneKey, doneLine.params) : pending}
          testID={props.testID}
          title={item.title}
          trailing={renderBadge()}
        />
      </View>
    </View>
  );
}

export default ChecklistRow;

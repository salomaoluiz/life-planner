import { View } from "react-native";

import { AvatarStack, Button, Card, IconTile, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import OwnerBadge from "@screens/Routine/components/OwnerBadge";
import routineTestIds from "@screens/Routine/testIds";

import RoutineCardUIModel from "../models/RoutineCardUIModel";
import useStyles from "../styles";

export interface RoutineCardProps {
  // The delete is preparing (the detail is being read for its mark count).
  busy?: boolean;
  // The phone shows the people as text, the wide layout as avatars.
  compact: boolean;
  model: RoutineCardUIModel;
  onDelete: (id: string) => void;
  onPress: (id: string) => void;
  onReactivate: (id: string) => void;
}

// Spec 173 FR 21: tile in the routine color, name, owner badge (more than one owner), "N tasks", the first three task
// names, the assignees of a family routine. The archived list adds Reactivate and Delete (never on a read-only family).
function RoutineCard({
  busy,
  compact,
  model,
  onDelete,
  onPress,
  onReactivate,
}: RoutineCardProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const ids = routineTestIds.list;
  const showActions = model.archived && !model.readOnly;

  return (
    <Card
      accessibilityLabel={model.name}
      onPress={() => onPress(model.id)}
      testID={ids.card(model.id)}
    >
      <View style={styles.card}>
        <IconTile color={model.color} name={model.icon} size="xl" />
        <View style={styles.cardBody}>
          <View style={styles.cardTitle}>
            <View style={styles.cardName}>
              <Text.Heading numberOfLines={2} value={model.name} />
            </View>
            {model.showOwner || model.readOnly ? (
              <OwnerBadge
                name={model.ownerName}
                readOnly={model.readOnly}
                testID={model.readOnly ? ids.readOnlyBadge : undefined}
              />
            ) : null}
          </View>
          <Text.BodyStrong value={model.tasksText} />
          <Text.Caption
            numberOfLines={2}
            tone="secondary"
            value={model.previewText}
          />
          {model.people.length > 0 && !compact ? (
            <AvatarStack
              accessibilityLabel={t("routines.detail.assignedTo", {
                names: model.peopleText,
              })}
              people={model.people}
            />
          ) : null}
          {model.people.length > 0 && compact ? (
            <Text.Caption tone="secondary" value={model.peopleText} />
          ) : null}
          {showActions ? (
            <View style={styles.cardActions}>
              <Button.Ghost
                inline
                label={t("routines.card.reactivate")}
                onPress={() => onReactivate(model.id)}
                testID={ids.cardReactivate(model.id)}
              />
              <Button.Ghost
                inline
                label={t("routines.card.delete")}
                loading={busy}
                onPress={() => onDelete(model.id)}
                testID={ids.cardDelete(model.id)}
                tone="expense"
              />
            </View>
          ) : null}
        </View>
      </View>
    </Card>
  );
}

export default RoutineCard;

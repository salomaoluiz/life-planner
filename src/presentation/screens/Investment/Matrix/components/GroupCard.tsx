import { View } from "react-native";

import { Badge, Button, Card, Text } from "@components";
import { MatrixGroup } from "@domain/entities/investment/MatrixEntities";
import { useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";

import { defaultClassLabels, isEliminatory } from "../models/matrixModel";
import useStyles from "../styles";
import matrixTestIds from "../testIds";

const PREVIEW_QUESTIONS = 3;

export interface GroupCardProps {
  group: MatrixGroup;
  onArchive: (id: string) => void;
  onDuplicate: (id: string) => void;
  onEdit: (id: string) => void;
  onMove: (id: string, direction: -1 | 1) => void;
  onReactivate: (id: string) => void;
}

// A group of the Fundamental matrix: name, weight or "Eliminatory", classes, the first questions and the actions.
function GroupCard(props: GroupCardProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const { group } = props;
  const archived = group.archivedAt !== null;
  const defaults = defaultClassLabels(group);

  return (
    <View style={styles.card}>
      <Card testID={matrixTestIds.groupCard(group.id)}>
        <View style={styles.cardBody}>
          <View style={styles.cardHead}>
            <Text.BodyStrong value={group.name} />
            <Badge
              label={
                isEliminatory(group.kind)
                  ? t("investment.matrix.eliminatory")
                  : t("investment.matrix.weight", { weight: group.weight ?? 1 })
              }
              tone={isEliminatory(group.kind) ? "expense" : "accent"}
            />
          </View>
          <Text.Caption
            tone="secondary"
            value={t("investment.matrix.groupMeta", {
              assets: group.assetCount,
              questions: group.questions.length,
            })}
          />
          <View style={styles.chips}>
            {group.classes.map((item) => (
              <Badge
                key={item.assetClass}
                label={t(
                  `investment.classGroup.${item.assetClass}` as TranslationKeys,
                )}
                tone="neutral"
              />
            ))}
            {defaults.length > 0 ? (
              <Badge
                icon="star-outline"
                label={t("investment.matrix.classDefault")}
                tone="warning"
              />
            ) : null}
          </View>
          <View style={styles.questions}>
            {group.questions.slice(0, PREVIEW_QUESTIONS).map((question) => (
              <Text.Caption
                key={question.id}
                tone="secondary"
                value={`• ${question.text}`}
              />
            ))}
          </View>
          <View style={styles.actions}>
            {archived ? (
              <Button.Secondary
                icon="archive-arrow-up-outline"
                label={t("investment.matrix.reactivate")}
                onPress={() => props.onReactivate(group.id)}
              />
            ) : (
              <>
                <Button.Secondary
                  icon="pencil-outline"
                  label={t("investment.matrix.edit")}
                  onPress={() => props.onEdit(group.id)}
                />
                <Button.Ghost
                  icon="content-copy"
                  label={t("investment.matrix.duplicate")}
                  onPress={() => props.onDuplicate(group.id)}
                />
                <Button.Ghost
                  accessibilityLabel={t("investment.matrix.moveUp")}
                  icon="arrow-up"
                  label={t("investment.matrix.moveUp")}
                  onPress={() => props.onMove(group.id, -1)}
                />
                <Button.Ghost
                  accessibilityLabel={t("investment.matrix.moveDown")}
                  icon="arrow-down"
                  label={t("investment.matrix.moveDown")}
                  onPress={() => props.onMove(group.id, 1)}
                />
                <Button.Ghost
                  icon="archive-outline"
                  label={t("investment.matrix.archive")}
                  onPress={() => props.onArchive(group.id)}
                  tone="expense"
                />
              </>
            )}
          </View>
        </View>
      </Card>
    </View>
  );
}

export default GroupCard;

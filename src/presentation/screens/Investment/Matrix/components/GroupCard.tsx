import { useState } from "react";
import { LayoutChangeEvent, View } from "react-native";

import { Badge, Card, IconButton, Text } from "@components";
import { MatrixGroup } from "@domain/entities/investment/MatrixEntities";
import { useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";

import { defaultClassLabels, isEliminatory } from "../models/matrixModel";
import useStyles from "../styles";
import matrixTestIds from "../testIds";

// At least five questions are previewed; more when they fit in the height the left pane already uses.
const MIN_PREVIEW_QUESTIONS = 5;
const QUESTION_LINE_HEIGHT = 22;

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
  const { colors, styles } = useStyles();
  const { t } = useTranslation();
  const { group } = props;
  const archived = group.archivedAt !== null;
  const defaults = defaultClassLabels(group);
  const [leftHeight, setLeftHeight] = useState(0);
  const fitting = Math.floor(leftHeight / QUESTION_LINE_HEIGHT);
  const previewCount = Math.max(MIN_PREVIEW_QUESTIONS, fitting);

  function onLeftLayout(event: LayoutChangeEvent) {
    setLeftHeight(event.nativeEvent.layout.height);
  }

  return (
    <View style={styles.card}>
      <Card testID={matrixTestIds.groupCard(group.id)}>
        <View style={styles.cardBody}>
          <View onLayout={onLeftLayout} style={styles.cardLeft}>
            <View style={styles.cardHead}>
              <Text.BodyStrong value={group.name} />
              <Badge
                label={
                  isEliminatory(group.kind)
                    ? t("investment.matrix.eliminatory")
                    : t("investment.matrix.weight", {
                        weight: group.weight ?? 1,
                      })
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
            <View style={styles.actions}>
              {archived ? (
                <IconButton
                  accessibilityLabel={t("investment.matrix.reactivate")}
                  name="archive-arrow-up-outline"
                  onPress={() => props.onReactivate(group.id)}
                />
              ) : (
                <>
                  <IconButton
                    accessibilityLabel={t("investment.matrix.edit")}
                    name="pencil-outline"
                    onPress={() => props.onEdit(group.id)}
                  />
                  <IconButton
                    accessibilityLabel={t("investment.matrix.duplicate")}
                    name="content-copy"
                    onPress={() => props.onDuplicate(group.id)}
                  />
                  <IconButton
                    accessibilityLabel={t("investment.matrix.moveUp")}
                    name="arrow-up"
                    onPress={() => props.onMove(group.id, -1)}
                  />
                  <IconButton
                    accessibilityLabel={t("investment.matrix.moveDown")}
                    name="arrow-down"
                    onPress={() => props.onMove(group.id, 1)}
                  />
                  <IconButton
                    accessibilityLabel={t("investment.matrix.archive")}
                    color={colors.expense}
                    name="archive-outline"
                    onPress={() => props.onArchive(group.id)}
                  />
                </>
              )}
            </View>
          </View>
          <View style={styles.questions}>
            {group.questions.slice(0, previewCount).map((question) => (
              <Text.Caption
                key={question.id}
                numberOfLines={1}
                tone="secondary"
                value={`• ${question.text}`}
              />
            ))}
          </View>
        </View>
      </Card>
    </View>
  );
}

export default GroupCard;

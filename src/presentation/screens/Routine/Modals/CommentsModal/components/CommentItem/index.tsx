import { StyleSheet, View } from "react-native";

import { Avatar, Badge, Button, MentionInput, Text } from "@components";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import { CommentsVM } from "@screens/Routine/Modals/CommentsModal/hooks";
import { CommentRow } from "@screens/Routine/Modals/CommentsModal/models/CommentsUIModel";
import routineTestIds from "@screens/Routine/testIds";

const ids = routineTestIds.comments;

interface Props {
  // Phone: the buttons show after a long press on the own comment; wide: always.
  actionsOpen: boolean;
  onLongPress: () => void;
  row: CommentRow;
  vm: CommentsVM;
}

// Spec 190 FR 7-8 (artboards "Web · Hoje com selos e modal", "Celular · Folha de comentários"): avatar, name, time,
// "(edited)", the "new" chip, Edit / Delete on the own comments, the text with the mentions highlighted.
function CommentItem({ actionsOpen, onLongPress, row, vm }: Props) {
  const { t } = useTranslation();
  const { colors, spacing } = useKitTheme();
  const editing = vm.edit.editingId === row.id;
  const styles = StyleSheet.create({
    actions: { flexDirection: "row", gap: spacing.xs },
    body: { flex: 1, gap: 4, minWidth: 0 },
    header: {
      alignItems: "center",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    root: {
      flexDirection: "row",
      gap: spacing.sm,
      opacity: row.local === "sending" ? 0.5 : 1,
    },
    spacer: { flex: 1 },
  });
  const when = row.edited
    ? `${row.when} ${t("routines.comments.edited")}`
    : row.when;

  const text = (
    <Text.Body>
      {row.parts.map((part, index) =>
        part.mention ? (
          <Text.BodyStrong
            color={colors.accentText}
            key={index}
            value={part.text}
          />
        ) : (
          part.text
        ),
      )}
    </Text.Body>
  );

  return (
    <Touchable
      accessibilityRole="text"
      focusRadius={12}
      minTouchTarget={false}
      onLongPress={row.canEdit ? onLongPress : undefined}
      testID={ids.item(row.id)}
    >
      <View style={styles.root}>
        <Avatar
          diameter={36}
          name={row.authorName}
          solid={row.mine ? "accent" : undefined}
        />
        <View style={styles.body}>
          <View style={styles.header}>
            <Text.BodyStrong value={row.authorName} />
            <Text.Caption tone="secondary" value={when} weight="700" />
            {row.isNew ? (
              <Badge
                label={t("routines.comments.new")}
                size="tag"
                tone="accent"
              />
            ) : null}
            <View style={styles.spacer} />
            {row.canEdit && actionsOpen && !editing ? (
              <View style={styles.actions}>
                <Button.Outline
                  label={t("routines.comments.edit")}
                  onPress={() => vm.edit.start(row.id)}
                  size="card"
                  strong
                  testID={ids.edit(row.id)}
                />
                <Button.Outline
                  label={t("routines.comments.delete")}
                  onPress={() => vm.remove.ask(row.id)}
                  size="card"
                  strong
                  testID={ids.delete(row.id)}
                  tone="expense"
                />
              </View>
            ) : null}
          </View>
          {editing ? (
            <View style={{ gap: spacing.xs }}>
              <MentionInput
                counterLabel={vm.counterLabel}
                formerLabel={vm.formerLabel}
                label={t("routines.comments.editLabel")}
                maxLength={vm.maxLength}
                meId={vm.me.id}
                members={vm.members}
                mentionLabel={t("routines.comments.mention")}
                minLines={2}
                names={vm.names}
                onChange={vm.edit.setDraft}
                testID={ids.editInput}
                value={vm.edit.draft}
              />
              <View style={styles.actions}>
                <Button.Primary
                  label={t("routines.comments.save")}
                  onPress={vm.edit.save}
                  size="card"
                  strong
                  testID={ids.editSave}
                />
                <Button.Outline
                  label={t("routines.comments.cancel")}
                  onPress={vm.edit.cancel}
                  size="card"
                  strong
                />
              </View>
            </View>
          ) : (
            text
          )}
          {row.local === "notSent" ? (
            <View style={styles.actions}>
              <Button.Outline
                label={t("routines.comments.notSent")}
                onPress={() => vm.onRetryItem(row.id)}
                size="card"
                strong
                testID={ids.itemRetry(row.id)}
                tone="expense"
              />
              <Button.Ghost
                label={t("routines.comments.delete")}
                onPress={() => vm.onDiscardItem(row.id)}
                size="card"
              />
            </View>
          ) : null}
        </View>
      </View>
    </Touchable>
  );
}

export default CommentItem;

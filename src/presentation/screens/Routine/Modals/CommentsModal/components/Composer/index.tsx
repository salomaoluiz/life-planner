import { StyleSheet, View } from "react-native";

import { Button, MentionInput, ReadOnlyNotice, Text } from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import { CommentsVM } from "@screens/Routine/Modals/CommentsModal/hooks";
import routineTestIds from "@screens/Routine/testIds";

const ids = routineTestIds.comments;

interface Props {
  compact: boolean;
  vm: CommentsVM;
}

// Spec 190 FR 6, 16 (artboards "Escrever comentário", "Celular · Folha de comentários"): the composer pinned under the
// conversation, or "Archived routine: read only" in its place.
function Composer({ compact, vm }: Props) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const styles = StyleSheet.create({
    root: { gap: spacing.xs },
    row: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
    spacer: { flex: 1 },
  });

  if (vm.readOnly) {
    return (
      <ReadOnlyNotice
        message={t("routines.comments.readOnly")}
        testID={ids.readOnly}
      />
    );
  }

  const hint = vm.offline
    ? t("routines.comments.offline")
    : [vm.pushHint].filter(Boolean).join(" · ");

  return (
    <View style={styles.root}>
      <MentionInput
        counterLabel={vm.counterLabel}
        disabled={vm.sending}
        error={vm.composerError ? t(vm.composerError) : undefined}
        formerLabel={vm.formerLabel}
        label={t("routines.comments.composerLabel")}
        maxLength={vm.maxLength}
        meId={vm.me.id}
        members={vm.members}
        mentionLabel={t("routines.comments.mention")}
        minLines={compact ? 2 : 3}
        names={vm.names}
        onChange={vm.setDraft}
        placeholder={t(
          vm.isFamily
            ? "routines.comments.placeholder"
            : "routines.comments.placeholderPersonal",
        )}
        testID={ids.input}
        value={vm.draft}
      />
      <View style={styles.row}>
        <View style={styles.spacer}>
          {hint ? (
            <Text.Caption
              testID={vm.offline ? ids.offline : ids.pushHint}
              tone="secondary"
              value={hint}
              weight="700"
            />
          ) : null}
        </View>
        <Button.Primary
          disabled={!vm.canSend}
          label={t("routines.comments.send")}
          loading={vm.sending}
          onPress={vm.onSend}
          size={compact ? "sheet" : "dialog"}
          strong
          testID={ids.send}
        />
      </View>
    </View>
  );
}

export default Composer;

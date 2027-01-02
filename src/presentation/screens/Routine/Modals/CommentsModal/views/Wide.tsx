import { StyleSheet, View } from "react-native";

import {
  AdaptiveViewProps,
  Badge,
  BottomSheet,
  Button,
  ConfirmDialog,
  Divider,
  SurfaceBlock,
  Text,
} from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

import CommentList from "../components/CommentList";
import Composer from "../components/Composer";
import MarkNoteCard from "../components/MarkNoteCard";
import { CommentsVM } from "../hooks";

const ids = routineTestIds.comments;
const LEFT_WIDTH = 340;
const TONES = {
  DONE: "income",
  MISSED: "expense",
  OVERDUE: "expense",
  PENDING: "warning",
  SKIPPED: "neutral",
} as const;

// "Web · Hoje com selos e modal de comentários em 2 colunas": a 1040 px dialog, the occurrence on the left (340) and the
// conversation with the composer pinned at the bottom on the right.
function Wide({ vm }: AdaptiveViewProps<CommentsVM>) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const styles = StyleSheet.create({
    composer: { paddingBottom: 22, paddingHorizontal: 28, paddingTop: 16 },
    left: { width: LEFT_WIDTH },
    right: { flex: 1, minHeight: 0 },
    root: { flex: 1, flexDirection: "row" },
  });

  return (
    <>
      <BottomSheet
        closeLabel={t("common.actions.close")}
        frame="request"
        onClose={vm.onClose}
        paneScroll
        presentation="inline"
        size="form"
        subtitle={vm.subtitle}
        testID={ids.modal}
        title={vm.title}
        visible
        wideHeight={760}
        wideMaxWidth={1040}
      >
        <View style={styles.root}>
          <View style={styles.left}>
            <SurfaceBlock fill gap={spacing.md} variant="dialogAsideStart">
              <View style={{ gap: spacing.xxs }}>
                <Text.Caption
                  size={12}
                  tone="secondary"
                  value={t("routines.comments.state.label").toUpperCase()}
                  weight="800"
                />
                <View style={{ alignSelf: "flex-start" }}>
                  <Badge
                    label={vm.state}
                    size="pill"
                    tone={TONES[vm.stateTone]}
                  />
                </View>
              </View>
              {vm.ownerLine ? (
                <View style={{ gap: spacing.xxs }}>
                  <Text.Caption
                    size={12}
                    tone="secondary"
                    value={t("routines.comments.owner.label").toUpperCase()}
                    weight="800"
                  />
                  <Text.BodyStrong value={vm.ownerLine} />
                </View>
              ) : null}
              {vm.markNote ? (
                <MarkNoteCard
                  by={vm.markNote.by}
                  text={vm.markNote.text}
                  when={vm.markNote.when}
                />
              ) : null}
              <Text.Caption
                lineHeight={18}
                size={12}
                tone="secondary"
                value={t("routines.comments.explain")}
                weight="600"
              />
              <Button.Outline
                fullWidth
                label={t("routines.comments.history")}
                onPress={vm.onHistory}
                size="dialog"
                strong
                testID={ids.history}
              />
            </SurfaceBlock>
          </View>
          <View style={styles.right}>
            <CommentList compact={false} vm={vm} />
            <Divider />
            <View style={styles.composer}>
              <Composer compact={false} vm={vm} />
            </View>
          </View>
        </View>
      </BottomSheet>
      <ConfirmDialog
        cancelLabel={t("routines.comments.cancel")}
        closeLabel={t("common.actions.close")}
        confirmLabel={t("routines.comments.delete")}
        message={t("routines.comments.deleteConfirmBody")}
        onCancel={vm.remove.cancel}
        onConfirm={vm.remove.confirm}
        testID={ids.deleteDialog}
        title={t("routines.comments.deleteConfirm")}
        visible={vm.remove.confirmId !== undefined}
      />
    </>
  );
}

export default Wide;

import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  ConfirmDialog,
} from "@components";
import useWindowSize from "@components/utils/useWindowSize";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

import CommentList from "../components/CommentList";
import Composer from "../components/Composer";
import MarkNoteCard from "../components/MarkNoteCard";
import { CommentsVM } from "../hooks";

const ids = routineTestIds.comments;
// The conversation takes about 45% of the screen (the sheet is about 75% with its header, note and composer).
const LIST_RATIO = 0.45;
const LIST_MIN = 220;

// "Celular · Folha de comentários": a sheet with the occurrence in its header, the mark note, the conversation (it scrolls
// and opens at the newest) and the composer pinned at the bottom. A long press on an own comment shows Edit / Delete.
function Compact({ vm }: AdaptiveViewProps<CommentsVM>) {
  const { t } = useTranslation();
  const window = useWindowSize();

  return (
    <>
      <BottomSheet
        closeLabel={t("common.actions.close")}
        footer={<Composer compact vm={vm} />}
        onClose={vm.onClose}
        presentation="inline"
        subtitle={[vm.subtitle, vm.state].filter(Boolean).join(" · ")}
        testID={ids.modal}
        title={vm.taskName === "" ? vm.title : vm.taskName}
        visible
      >
        <View style={{ gap: 12 }}>
          {vm.markNote ? (
            <MarkNoteCard
              by={vm.markNote.by}
              text={vm.markNote.text}
              when={vm.markNote.when}
            />
          ) : null}
          <View
            style={{ height: Math.max(LIST_MIN, window.height * LIST_RATIO) }}
          >
            <CommentList compact vm={vm} />
          </View>
          <Button.Ghost
            label={t("routines.comments.history")}
            onPress={vm.onHistory}
            testID={ids.history}
          />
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

export default Compact;

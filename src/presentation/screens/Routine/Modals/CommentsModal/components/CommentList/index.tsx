import { useRef, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";

import { EmptyState, ErrorState } from "@components";
import Skeleton from "@components/Skeleton";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import { CommentsVM } from "@screens/Routine/Modals/CommentsModal/hooks";
import routineTestIds from "@screens/Routine/testIds";

import CommentItem from "../CommentItem";

const ids = routineTestIds.comments;

interface Props {
  compact: boolean;
  // Rendered above the list inside the same scroll (the phone's mark note card).
  header?: React.ReactNode;
  vm: CommentsVM;
}

// Spec 190 FR 5, 16: the conversation, oldest first, opening at the newest comment. A loading skeleton of 3, an error with
// retry and the empty state ("No comments yet. Write the first one.").
function CommentList({ compact, header, vm }: Props) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const scroll = useRef<ScrollView>(null);
  const [actionsFor, setActionsFor] = useState<string>();
  const styles = StyleSheet.create({
    content: { gap: 18, padding: compact ? spacing.md : spacing.lg },
  });

  function body() {
    if (vm.isLoading) {
      return (
        <View accessibilityLabel={t("routines.comments.loading")}>
          <Skeleton.ListItem />
          <Skeleton.ListItem />
          <Skeleton.ListItem />
        </View>
      );
    }

    if (vm.error) {
      return (
        <ErrorState
          message={t("routines.comments.error")}
          onRetry={vm.onRetry}
          retryLabel={t("routines.comments.retry")}
          testID={ids.error}
        />
      );
    }

    if (vm.rows.length === 0) {
      return (
        <EmptyState
          icon="comment-outline"
          message={t("routines.comments.empty")}
          testID={ids.empty}
          title=""
        />
      );
    }

    return vm.rows.map((row) => (
      <CommentItem
        actionsOpen={!compact || actionsFor === row.id}
        key={row.id}
        onLongPress={() => setActionsFor(row.id)}
        row={row}
        vm={vm}
      />
    ));
  }

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      onContentSizeChange={() =>
        scroll.current?.scrollToEnd({ animated: false })
      }
      ref={scroll}
      showsVerticalScrollIndicator={false}
      style={{ flex: 1 }}
    >
      {header}
      {body()}
    </ScrollView>
  );
}

export default CommentList;

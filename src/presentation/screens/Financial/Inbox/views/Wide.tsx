import { RefreshControl, ScrollView, View } from "react-native";

import { AdaptiveViewProps, ReadOnlyNotice, Text } from "@components";
import { useTranslation } from "@presentation/i18n";

import InboxBody from "../components/InboxBody";
import InboxToast from "../components/InboxToast";
import { InboxVM } from "../hooks";
import useStyles from "../styles";
import inboxScreenTestIds from "../testIds";

// Spec 165 FR 34 / section 8 / acceptance 19: web and tablet layout, list on the left and summary + iPhone cards on
// the right.
function Wide({ vm }: AdaptiveViewProps<InboxVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  return (
    <View style={styles.root} testID={inboxScreenTestIds.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            onRefresh={vm.onRefresh}
            refreshing={vm.isRefreshing}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <Text.Body
          tone="secondary"
          value={t("financial.inbox.screenSubtitle")}
        />
        {vm.readOnly ? (
          <ReadOnlyNotice
            message={t("financial.inbox.readOnly")}
            testID={inboxScreenTestIds.readOnlyNotice}
          />
        ) : null}
        <InboxBody vm={vm} />
      </ScrollView>
      <InboxToast onHide={vm.onToastHide} onUndo={vm.onUndo} toast={vm.toast} />
    </View>
  );
}

export default Wide;

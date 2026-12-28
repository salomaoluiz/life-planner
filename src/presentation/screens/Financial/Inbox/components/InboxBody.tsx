import { View } from "react-native";

import { EmptyState, ErrorState } from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";

import { InboxVM } from "../hooks";
import useStyles from "../styles";
import inboxScreenTestIds from "../testIds";
import InboxGroups from "./InboxGroups";
import InboxSidebar from "./InboxSidebar";

interface Props {
  compact?: boolean;
  vm: InboxVM;
}

// Spec 165 section 8: loading, error, empty and the loaded list (two columns wide, one column compact).
function InboxBody({ compact, vm }: Props) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  if (vm.isError) {
    return (
      <ErrorState
        message={t("financial.inbox.loadError")}
        onRetry={vm.onRetry}
        retryLabel={t("common.actions.tryAgain")}
        testID={inboxScreenTestIds.error}
      />
    );
  }

  if (vm.isLoading) {
    return (
      <View style={styles.column} testID={inboxScreenTestIds.loading}>
        <Skeleton.Card testID={inboxScreenTestIds.skeleton} />
        <Skeleton.Card testID={inboxScreenTestIds.skeleton} />
      </View>
    );
  }

  if (vm.isEmpty) {
    return (
      <EmptyState
        actionLabel={t("financial.inbox.emptyLink")}
        message={t("financial.inbox.emptyHint")}
        onAction={vm.onIntegrationsPress}
        testID={inboxScreenTestIds.empty}
        title={t("financial.inbox.empty")}
      />
    );
  }

  const groups = (
    <InboxGroups
      cards={vm.cards}
      compact={compact}
      groups={vm.groups}
      onDiscard={vm.onDiscard}
      onOpenUpcoming={vm.onOpenUpcoming}
      onRecord={vm.onRecord}
    />
  );
  const sidebar = (
    <InboxSidebar
      count={vm.count}
      currency={vm.currency}
      inTotal={vm.inTotal}
      onIntegrationsPress={vm.onIntegrationsPress}
      onOpenUpcoming={() => vm.onOpenUpcoming()}
      outTotal={vm.outTotal}
      upcoming={vm.upcoming}
    />
  );

  if (compact) {
    return (
      <View style={styles.column}>
        {groups}
        {sidebar}
      </View>
    );
  }

  return (
    <View style={styles.contentRow}>
      <View style={styles.left}>{groups}</View>
      <View style={styles.right}>{sidebar}</View>
    </View>
  );
}

export default InboxBody;

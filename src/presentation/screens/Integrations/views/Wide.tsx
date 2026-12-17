import { View } from "react-native";

import {
  AdaptiveViewProps,
  Button,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Screen,
  Text,
  Toast,
  useDensity,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";

import TokenCard from "../components/TokenCard";
import { IntegrationsVM } from "../hooks";
import useStyles from "../styles";
import integrationsTestIds from "../testIds";

const SKELETON_CARDS = [0, 1];

// Spec 165 F5 / section 8: web and tablet show two columns of token cards and the create button on the header;
// compact shows one column and the create button pinned to the bottom.
function Wide({ vm }: AdaptiveViewProps<IntegrationsVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const compact = useDensity().density === "compact";
  const cellStyle = compact ? styles.cellCompact : styles.cellWide;

  function renderBody() {
    if (vm.isError) {
      return (
        <ErrorState
          message={t("configurations.integrations.loadError")}
          onRetry={vm.onRetry}
          retryLabel={t("common.actions.tryAgain")}
          testID={integrationsTestIds.error}
        />
      );
    }

    if (vm.isLoading) {
      return (
        <View style={styles.grid} testID={integrationsTestIds.loading}>
          {SKELETON_CARDS.map((key) => (
            <View key={key} style={cellStyle}>
              <Skeleton.Card testID={integrationsTestIds.skeleton} />
            </View>
          ))}
        </View>
      );
    }

    if (vm.isEmpty) {
      return (
        <EmptyState
          actionLabel={
            compact ? undefined : t("configurations.integrations.create")
          }
          message={t("configurations.integrations.empty.description")}
          onAction={compact ? undefined : vm.onCreatePress}
          testID={integrationsTestIds.empty}
          title={t("configurations.integrations.empty.title")}
        />
      );
    }

    return (
      <View style={styles.grid}>
        {vm.tokens.map((token) => (
          <View key={token.id} style={cellStyle}>
            <TokenCard
              compact={compact}
              onRevoke={vm.onRevokePress}
              token={token}
            />
          </View>
        ))}
      </View>
    );
  }

  const stickyCreate =
    compact && !vm.isLoading && !vm.isError ? (
      <View style={styles.stickyBar}>
        <Button.Primary
          fullWidth
          label={t("configurations.integrations.create")}
          onPress={vm.onCreatePress}
          size="lg"
          testID={integrationsTestIds.create}
        />
      </View>
    ) : undefined;

  const toast = (
    <Toast
      durationMs={vm.toast?.durationMs}
      message={vm.toast ? t(vm.toast.messageKey) : ""}
      onHide={vm.onToastHide}
      testID={integrationsTestIds.toast}
      visible={!!vm.toast}
    />
  );

  return (
    <>
      <Screen
        maxWidth={1100}
        onRefresh={vm.onRefresh}
        overlay={
          <>
            {stickyCreate}
            {toast}
          </>
        }
        refreshing={vm.isRefreshing}
        scroll
        testID={integrationsTestIds.screen}
      >
        <View
          style={[
            styles.content,
            stickyCreate ? styles.contentWithSticky : undefined,
          ]}
        >
          <Button.Ghost
            icon="arrow-left"
            inline
            label={t("configurations.integrations.back")}
            onPress={vm.onBackPress}
            testID={integrationsTestIds.back}
          />
          <View
            style={[styles.header, compact ? styles.headerCompact : undefined]}
          >
            <View style={styles.headerText}>
              <Text.Title value={t("configurations.integrations.title")} />
              <Text.Body
                tone="secondary"
                value={t("configurations.integrations.explanation")}
              />
            </View>
            {compact ? null : (
              <Button.Primary
                icon="plus"
                label={t("configurations.integrations.create")}
                onPress={vm.onCreatePress}
                testID={integrationsTestIds.create}
              />
            )}
          </View>
          {renderBody()}
          <Text.Caption
            testID={integrationsTestIds.footnote}
            tone="secondary"
            value={t("configurations.integrations.footnote")}
          />
        </View>
      </Screen>
      <ConfirmDialog
        cancelLabel={t("configurations.integrations.cancel")}
        closeLabel={t("configurations.integrations.close")}
        confirmLabel={t("configurations.integrations.revokeConfirmAction")}
        loading={vm.isRevoking}
        message={t("configurations.integrations.revokeConfirmMessage")}
        onCancel={vm.onRevokeCancel}
        onConfirm={vm.onRevokeConfirm}
        testID={integrationsTestIds.revokeDialog}
        title={t("configurations.integrations.revokeConfirmTitle")}
        visible={!!vm.revokeTargetId}
      />
    </>
  );
}

export default Wide;

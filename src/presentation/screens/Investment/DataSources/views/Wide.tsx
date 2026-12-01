import { StyleSheet, View } from "react-native";

import {
  AdaptiveViewProps,
  Card,
  ErrorState,
  Screen,
  StatusBanner,
  Text,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import { INVESTMENT_OVERVIEW_MAX_WIDTH } from "@screens/Investment/constants";
import SectionHeader from "@screens/Investment/Layout/components/SectionHeader";

import ProviderCard from "../components/ProviderCard";
import { DataSourcesVM } from "../hooks";
import dataSourcesTestIds from "../testIds";

// Spec 132 section 8 (artboards "Fontes de dados · web/tablet" and "mobile"): the provider cards wrap into two
// columns when there is room, one on a phone; the table "O que vem de onde" turns into label/value rows.
function Wide({ vm }: AdaptiveViewProps<DataSourcesVM>) {
  const { t } = useTranslation();
  const { colors, spacing } = useKitTheme();
  const styles = StyleSheet.create({
    blocks: { gap: spacing.lg, paddingBottom: spacing.xxl },
    cell: { flexBasis: 160, flexGrow: 1, flexShrink: 1, gap: spacing.xxs },
    grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
    root: { flex: 1 },
    row: {
      borderBottomColor: colors.border,
      borderBottomWidth: StyleSheet.hairlineWidth,
      flexDirection: "row",
      flexWrap: "wrap",
      gap: spacing.sm,
      paddingVertical: spacing.sm,
    },
    stack: { gap: spacing.sm },
  });

  function renderBody() {
    if (vm.isError) {
      return (
        <ErrorState
          message={t("investment.dataSources.error")}
          onRetry={vm.onRetry}
          retryLabel={t("investment.dataSources.retry")}
          testID={dataSourcesTestIds.errorRetry}
        />
      );
    }

    if (vm.isLoading || !vm.data) {
      return (
        <View style={styles.stack}>
          <Skeleton.Card />
          <Skeleton.Card />
        </View>
      );
    }

    const { banner } = vm;

    return (
      <>
        {banner ? (
          <StatusBanner
            icon="alert-outline"
            message={t(`investment.dataSources.banner.${banner.key}`, {
              ...banner.params,
            })}
            testID={dataSourcesTestIds.banner}
          />
        ) : null}
        <View style={styles.grid}>
          {vm.data.providers.map((provider) => (
            <ProviderCard
              key={provider.provider}
              provider={provider}
              resetsOn={vm.data?.resetsOn ?? ""}
              vm={vm}
            />
          ))}
        </View>
        <Card testID={dataSourcesTestIds.whereFrom}>
          <View style={styles.stack}>
            <Text.BodyStrong value={t("investment.dataSources.whereFrom")} />
            {vm.chainRows.map((row) => (
              <View
                key={row.key}
                style={styles.row}
                testID={dataSourcesTestIds.chain(row.key)}
              >
                <View style={styles.cell}>
                  <Text.Caption
                    tone="secondary"
                    value={t("investment.dataSources.columns.data")}
                  />
                  <Text.Caption value={row.label} />
                </View>
                <View style={styles.cell}>
                  <Text.Caption
                    tone="secondary"
                    value={t("investment.dataSources.columns.order")}
                  />
                  <Text.Caption value={row.order} />
                </View>
                <View style={styles.cell}>
                  <Text.Caption
                    tone="secondary"
                    value={t("investment.dataSources.columns.last")}
                  />
                  <Text.Caption
                    value={
                      row.last ?? t("investment.dataSources.neverAnswered")
                    }
                  />
                </View>
              </View>
            ))}
          </View>
        </Card>
      </>
    );
  }

  return (
    <View style={styles.root}>
      <Screen
        maxWidth={INVESTMENT_OVERVIEW_MAX_WIDTH}
        scroll
        testID={dataSourcesTestIds.screen}
      >
        <SectionHeader section="dataSources" />
        <View style={styles.blocks}>
          <View style={styles.stack}>
            <Text.Body
              tone="secondary"
              value={t("investment.dataSources.subtitle")}
            />
            {vm.monthLine ? (
              <Text.Caption
                testID={dataSourcesTestIds.month}
                tone="secondary"
                value={vm.monthLine}
              />
            ) : null}
          </View>
          {renderBody()}
        </View>
      </Screen>
    </View>
  );
}

export default Wide;

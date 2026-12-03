import { FlashList } from "@shopify/flash-list";
import { useMemo } from "react";
import { View } from "react-native";

import {
  AdaptiveViewProps,
  Button,
  ChipGroup,
  EmptyState,
  ErrorState,
  IconButton,
  ReadOnlyNotice,
  Screen,
  StatusBanner,
  Text,
  Toast,
  useDensity,
} from "@components";
import Skeleton from "@components/Skeleton";
import { InvestmentAssetStatus } from "@domain/entities/investment/enums";
import { useTranslation } from "@presentation/i18n";
import {
  ALL_OWNERS,
  translateChoices,
} from "@screens/Financial/models/ownerOptions";
import { INVESTMENT_MAX_WIDTH } from "@screens/Investment/constants";
import SectionHeader from "@screens/Investment/Layout/components/SectionHeader";
import { ListEntry } from "@screens/Investment/models/assetList";
import investmentTestIds from "@screens/Investment/testIds";

import {
  BlockFooter,
  BlockHeader,
  ColumnsHeader,
} from "../components/AssetClassBlock";
import AssetRowItem from "../components/AssetRowItem";
import ListToolbar from "../components/ListToolbar";
import PendingStrip from "../components/PendingStrip";
import PortfolioSummaryCard from "../components/PortfolioSummaryCard";
import { InvestmentListVM } from "../hooks";
import useStyles from "../styles";

const SKELETON_ROWS = [0, 1, 2, 3, 4];

function Wide({ vm }: AdaptiveViewProps<InvestmentListVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const compact = useDensity().density === "compact";
  const archivedTab = vm.tab === InvestmentAssetStatus.ARCHIVED;
  const hasContent = !vm.isLoading && !vm.errorMessage && !vm.isEmpty;
  // The column header belongs to the table (web/tablet).
  const data = useMemo(
    () =>
      compact
        ? vm.entries.filter((entry) => entry.kind !== "columnsHeader")
        : vm.entries,
    [vm.entries, compact],
  );

  function renderItem({ item }: { item: ListEntry }) {
    switch (item.kind) {
      case "blockFooter":
        return <BlockFooter />;
      case "blockHeader":
        return (
          <BlockHeader
            assetClass={item.assetClass}
            matched={item.matched}
            onToggle={vm.onToggleBlock}
            open={item.open}
            total={item.total}
          />
        );
      case "columnsHeader":
        return <ColumnsHeader assetClass={item.assetClass} />;
      default:
        return (
          <AssetRowItem
            onPress={vm.onRowPress}
            row={item.row}
            showOwner={vm.ownerFilter === ALL_OWNERS}
          />
        );
    }
  }

  function renderEmpty() {
    if (vm.isLoading) {
      return (
        <View testID={investmentTestIds.list.skeleton}>
          {SKELETON_ROWS.map((key) => (
            <Skeleton.ListItem key={key} />
          ))}
        </View>
      );
    }

    if (vm.errorMessage) {
      return (
        <ErrorState
          message={t("investment.errors.generic")}
          onRetry={vm.onRetry}
          retryLabel={t("common.actions.tryAgain")}
        />
      );
    }

    if (vm.isEmpty) {
      return (
        <EmptyState
          actionLabel={
            vm.readOnly || archivedTab
              ? undefined
              : t("investment.list.newAsset")
          }
          icon="chart-line"
          message={
            archivedTab
              ? t("investment.list.emptyArchivedBody")
              : t("investment.list.emptyBody")
          }
          onAction={vm.readOnly || archivedTab ? undefined : vm.onAddPress}
          testID={investmentTestIds.list.emptyState}
          title={
            archivedTab
              ? t("investment.list.emptyArchivedTitle")
              : t("investment.list.emptyTitle")
          }
        />
      );
    }

    return (
      <View style={styles.noResults} testID={investmentTestIds.list.noResults}>
        <Text.Body align="center" value={t("investment.list.noResults")} />
        <Button.Ghost
          label={t("common.actions.clear")}
          onPress={() => vm.onSearchChange("")}
        />
      </View>
    );
  }

  return (
    <Screen
      list={
        <FlashList
          data={data}
          estimatedItemSize={compact ? 80 : 60}
          getItemType={(entry: ListEntry) => entry.kind}
          keyExtractor={(entry: ListEntry) => entry.key}
          ListEmptyComponent={renderEmpty()}
          ListFooterComponent={
            hasContent ? (
              <View style={styles.footnote}>
                <Text.Caption
                  testID={investmentTestIds.list.footnote}
                  tone="secondary"
                  value={t("investment.list.footnote")}
                />
              </View>
            ) : null
          }
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          testID="flashList"
        />
      }
      maxWidth={INVESTMENT_MAX_WIDTH}
      onRefresh={vm.onRefresh}
      refreshing={vm.isRefreshing}
      testID={investmentTestIds.list.screen}
    >
      <View style={styles.header}>
        <SectionHeader
          actions={
            vm.readOnly ? null : (
              <IconButton
                accessibilityLabel={t("investment.list.newAsset")}
                name="plus"
                onPress={vm.onAddPress}
                testID={investmentTestIds.list.addButton}
              />
            )
          }
          section="assets"
        />
        <ChipGroup
          layout="scroll"
          mode="single"
          onChange={vm.onOwnerFilterChange}
          options={translateChoices(vm.ownerChoices, t)}
          testID={investmentTestIds.list.ownerFilter}
          value={vm.ownerFilter}
        />
        {vm.readOnly ? (
          <ReadOnlyNotice
            message={t("family.archived.banner")}
            testID={investmentTestIds.list.readOnlyBanner}
          />
        ) : null}
        {hasContent ? (
          <PortfolioSummaryCard
            activeClass={vm.classFilter}
            archived={archivedTab}
            onClassPress={vm.onClassFilterToggle}
            quotes={{
              disabled: vm.quotesDisabled || vm.quotesRefreshing,
              onRefresh: vm.onQuotesRefresh,
              refreshing: vm.quotesRefreshing,
              secondsLeft: vm.quotesSecondsLeft,
              show: vm.hasQuotes,
              time: vm.quotesTime,
            }}
            summary={vm.summary}
            totals={vm.totals}
          />
        ) : null}
        {vm.quotesSourceDown ? (
          <StatusBanner
            message={t("investment.quote.sourceDown")}
            testID={investmentTestIds.list.sourceDownBanner}
          />
        ) : null}
        {hasContent && !archivedTab ? (
          <PendingStrip
            maturedAssets={vm.pendingAssets}
            onConfirmMaturity={vm.onConfirmMaturity}
            onReviewSuggestions={vm.onSuggestionsPress}
            readOnly={vm.readOnly}
            suggestionsCount={vm.suggestionsCount}
          />
        ) : null}
        <ListToolbar
          allCollapsed={vm.allCollapsed}
          archivedCount={vm.archivedCount}
          assetsCount={vm.assetsCount}
          hasAny={vm.hasAny}
          onSearchChange={vm.onSearchChange}
          onSortChange={vm.onSortChange}
          onTabChange={vm.onTabChange}
          onToggleAll={vm.onToggleAll}
          search={vm.search}
          sort={vm.sort}
          tab={vm.tab}
          wide={!compact}
        />
        {vm.classFilter ? (
          <View style={styles.headerTop}>
            <Text.Caption
              tone="secondary"
              value={t("investment.list.classFilter", {
                class: t(`investment.classGroup.${vm.classFilter}`),
              })}
            />
            <Button.Ghost
              icon="close"
              label={t("investment.list.classFilterClear")}
              onPress={() => vm.onClassFilterToggle(vm.classFilter!)}
              testID={investmentTestIds.list.classFilterClear}
            />
          </View>
        ) : null}
      </View>
      <Toast
        icon="lock-outline"
        message={t("family.archived.readOnly")}
        onHide={vm.onToastHide}
        testID={investmentTestIds.list.readOnlyToast}
        visible={vm.toastVisible}
      />
    </Screen>
  );
}

export default Wide;

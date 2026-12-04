import { StyleSheet, View } from "react-native";

import {
  Button,
  ChipGroup,
  IconButton,
  ScreenHeader,
  SearchField,
  Text,
} from "@components";
import { useTranslation } from "@presentation/i18n";
import { useTheme } from "@presentation/theme";
import { StockVM } from "@screens/Stock/hooks";
import stockTestIds from "@screens/Stock/testIds";

export interface StockListToolbarProps {
  hasContent: boolean;
  subtitle?: string;
  title: string;
  vm: StockVM;
  /** `false` below 768 px: three header actions, sort beside the search, one-line filter buttons */
  wide: boolean;
}

function namesOf(options: Array<{ id: string; label: string }>, ids: string[]) {
  return options
    .filter((option) => ids.includes(option.id))
    .map((option) => option.label)
    .join(", ");
}

function StockListToolbar({
  hasContent,
  subtitle,
  title,
  vm,
  wide,
}: StockListToolbarProps) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { spacing } = theme.sizes;
  const styles = StyleSheet.create({
    catalogChips: {
      alignItems: "center",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: spacing.sm,
    },
    catalogChipsCompact: { flexDirection: "row", gap: spacing.sm },
    fill: { flex: 1, minWidth: 0 },
    // The chips bleed to the screen edge so the cut chip reads as "scrolls".
    scroll: { marginRight: -spacing.lg },
    scrollContent: { paddingRight: spacing.lg },
    searchRow: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
  });

  const sortButton = (
    <IconButton
      accessibilityLabel={
        wide
          ? t("stock.list.sort.open")
          : t("stock.list.sort.openWithValue", {
              value: t(
                vm.sortOptions.find((option) => option.value === vm.sort)
                  ?.labelKey ?? "stock.list.sort.expiration",
              ),
            })
      }
      name="sort"
      onPress={vm.onOpenSort}
      testID={stockTestIds.sortButton}
      variant={wide ? undefined : "raised"}
    />
  );
  const scanButton = (
    <IconButton
      accessibilityLabel={t("stock.barcode.entry")}
      name="barcode-scan"
      onPress={vm.onScanPress}
      testID={stockTestIds.scanButton}
    />
  );
  const addButton = vm.readOnly ? null : (
    <IconButton
      accessibilityLabel={t("stock.list.add")}
      name="plus"
      onPress={vm.onAddPress}
      testID={stockTestIds.addButton}
    />
  );

  const actions = wide ? (
    <>
      {hasContent ? sortButton : null}
      {scanButton}
      {hasContent ? (
        <Button.Secondary
          label={t("stock.group.bannerAction")}
          onPress={vm.onGroupPress}
          testID={stockTestIds.groupButton}
        />
      ) : null}
      <Button.Secondary
        label={t("stock.catalog.open")}
        onPress={vm.onCatalogPress}
        testID={stockTestIds.catalogButton}
      />
      {addButton}
    </>
  ) : (
    <>
      {scanButton}
      <IconButton
        accessibilityLabel={t("stock.list.moreActions")}
        name="dots-vertical"
        onPress={vm.onOpenMore}
        testID={stockTestIds.moreActions}
      />
      {addButton}
    </>
  );

  const categoryLabel = vm.categoryIds.length
    ? t("stock.list.filter.categoryValue", {
        names: namesOf(vm.categoryOptions, vm.categoryIds),
      })
    : t("stock.list.filter.categories");
  const locationLabel = vm.locationIds.length
    ? t("stock.list.filter.locationValue", {
        names: namesOf(vm.locationOptions, vm.locationIds),
      })
    : t("stock.list.filter.locations");

  const search = (
    <SearchField
      clearLabel={t("common.actions.clear")}
      onChangeText={vm.onSearchChange}
      placeholder={t("stock.list.search")}
      testID={stockTestIds.search}
      value={vm.search}
    />
  );

  return (
    <>
      <ScreenHeader actions={actions} subtitle={subtitle} title={title} />
      {hasContent ? (
        <>
          {wide ? (
            search
          ) : (
            <View style={styles.searchRow}>
              <View style={styles.fill}>{search}</View>
              {sortButton}
            </View>
          )}
          <ChipGroup
            layout="scroll"
            mode="single"
            onChange={vm.onFilterChange}
            options={vm.filterOptions.map((option) => ({
              count: option.count,
              icon: option.archived ? "archive-outline" : undefined,
              label: option.labelKey
                ? t(option.labelKey)
                : (option.label ?? ""),
              value: option.value,
            }))}
            scrollContentStyle={wide ? undefined : styles.scrollContent}
            scrollStyle={wide ? undefined : styles.scroll}
            testID={stockTestIds.filter}
            value={vm.activeFilter}
          />
          <View style={wide ? styles.catalogChips : styles.catalogChipsCompact}>
            <Button.Secondary
              accessibilityLabel={categoryLabel}
              label={categoryLabel}
              numberOfLines={wide ? undefined : 1}
              onPress={vm.onOpenCategorySheet}
              style={wide ? undefined : styles.fill}
              testID={stockTestIds.categoryFilter}
            />
            <Button.Secondary
              accessibilityLabel={locationLabel}
              label={locationLabel}
              numberOfLines={wide ? undefined : 1}
              onPress={vm.onOpenLocationSheet}
              style={wide ? undefined : styles.fill}
              testID={stockTestIds.locationFilter}
            />
            {wide ? (
              <Text.Caption value={t("stock.list.filter.childrenHint")} />
            ) : null}
          </View>
          {wide ? null : (
            <Text.Caption value={t("stock.list.filter.childrenHint")} />
          )}
        </>
      ) : null}
    </>
  );
}

export default StockListToolbar;

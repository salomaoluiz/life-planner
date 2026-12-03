import { useState } from "react";
import { View } from "react-native";

import {
  BottomSheet,
  Button,
  IconButton,
  ListItem,
  Menu,
  SearchField,
  SegmentedControl,
} from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import { InvestmentAssetStatus } from "@domain/entities/investment/enums";
import { useTranslation } from "@presentation/i18n";
import { ListSort } from "@screens/Investment/models/assetList";
import investmentTestIds from "@screens/Investment/testIds";

interface Props {
  allCollapsed: boolean;
  archivedCount: number;
  assetsCount: number;
  hasAny: boolean;
  onSearchChange: (value: string) => void;
  onSortChange: (sort: ListSort) => void;
  onTabChange: (value: string) => void;
  onToggleAll: () => void;
  search: string;
  sort: ListSort;
  tab: InvestmentAssetStatus;
  wide: boolean;
}

const SORTS: ListSort[] = ["VALUE", "RESULT", "NAME"];

// Spec 140 FR 5: search, tabs, sort and collapse-all in one row on web/tablet (wraps when narrow); on the phone the
// search and the sort icon share a row and the tabs sit full width under it. The search never overflows.
function ListToolbar(props: Props) {
  const { spacing } = useKitTheme();
  const { t } = useTranslation();
  const [sortOpen, setSortOpen] = useState(false);
  const sortLabel = t(`investment.list.sort.${props.sort}`);

  function choose(sort: ListSort) {
    props.onSortChange(sort);
    setSortOpen(false);
  }

  const search = props.hasAny ? (
    <View style={{ flex: 1, minWidth: 0 }}>
      <SearchField
        clearLabel={t("common.actions.clear")}
        onChangeText={props.onSearchChange}
        placeholder={t("investment.list.search")}
        testID={investmentTestIds.list.search}
        value={props.search}
      />
    </View>
  ) : (
    <View style={{ flex: 1 }} />
  );
  const tabs = (
    <SegmentedControl
      accessibilityLabel={t("investment.list.title")}
      onChange={props.onTabChange}
      options={[
        {
          label: t("investment.list.tabs.assets", { count: props.assetsCount }),
          value: InvestmentAssetStatus.ACTIVE,
        },
        {
          label: t("investment.list.tabs.archived", {
            count: props.archivedCount,
          }),
          value: InvestmentAssetStatus.ARCHIVED,
        },
      ]}
      testID="investment.list.tabs"
      value={props.tab}
    />
  );
  const options = SORTS.map((value, index) => (
    <ListItem
      divider={index < SORTS.length - 1}
      inset
      key={value}
      onPress={() => choose(value)}
      selected={props.sort === value}
      testID={investmentTestIds.list.sortOption(value)}
      title={t(`investment.list.sort.${value}`)}
    />
  ));

  if (!props.wide) {
    return (
      <View style={{ gap: spacing.sm }}>
        <View
          style={{
            alignItems: "center",
            flexDirection: "row",
            gap: spacing.sm,
          }}
        >
          {search}
          <IconButton
            accessibilityLabel={`${t("investment.list.sort.label")}: ${sortLabel}`}
            name="sort"
            onPress={() => setSortOpen(true)}
            testID={investmentTestIds.list.sort}
            variant="raised"
          />
        </View>
        {tabs}
        <BottomSheet
          closeLabel={t("common.actions.close")}
          onClose={() => setSortOpen(false)}
          title={t("investment.list.sort.label")}
          visible={sortOpen}
        >
          {options}
        </BottomSheet>
      </View>
    );
  }

  return (
    <View
      style={{
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
      }}
    >
      <View style={{ flexBasis: 160, flexGrow: 1, flexShrink: 1, minWidth: 0 }}>
        {search}
      </View>
      {tabs}
      <Menu
        anchor={
          <Button.Secondary
            icon="sort"
            label={`${t("investment.list.sort.label")}: ${sortLabel}`}
            onPress={() => setSortOpen(true)}
            testID={investmentTestIds.list.sort}
          />
        }
        onDismiss={() => setSortOpen(false)}
        visible={sortOpen}
      >
        {options}
      </Menu>
      {props.hasAny ? (
        <Button.Ghost
          label={
            props.allCollapsed
              ? t("investment.list.expandAll")
              : t("investment.list.collapseAll")
          }
          onPress={props.onToggleAll}
          testID={investmentTestIds.list.toggleAll}
        />
      ) : null}
    </View>
  );
}

export default ListToolbar;

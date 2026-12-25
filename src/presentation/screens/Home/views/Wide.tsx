import { View } from "react-native";

import {
  AdaptiveViewProps,
  ChipGroup,
  Screen,
  ScreenHeader,
  Section,
  SelectField,
  Toast,
} from "@components";
import { HOME_MARK_LINGER_MS } from "@domain/entities/routine/RoutineHomeEntities";
import { useTranslation } from "@presentation/i18n";
import inboxTestIds from "@screens/Financial/utils/inboxTestIds";
import ProfileButton from "@screens/Navigation/containers/ProfileButton";
import NotificationBell from "@screens/Notifications/containers/NotificationBell";
import NotificationPermissionCard from "@screens/Notifications/containers/NotificationPermissionCard";
import TodaySummaryCard from "@screens/Notifications/containers/TodaySummaryCard";

import FinanceBalanceCard from "../components/FinanceBalanceCard";
import InvestmentsSection from "../components/InvestmentsSection";
import LowestBalanceTiles from "../components/LowestBalanceTiles";
import PendingPurchaseBanner from "../components/PendingPurchaseBanner";
import RoutinesSection from "../components/RoutinesSection";
import StockAttentionListCard from "../components/StockAttentionListCard";
import StockShoppingListCard from "../components/StockShoppingListCard";
import StockSummaryCard from "../components/StockSummaryCard";
import TravelSection from "../components/TravelSection";
import UpcomingList from "../components/UpcomingList";
import { HomeVM } from "../hooks";
import useStyles from "../styles";
import homeTestIds from "../testIds";

// Home has two columns on wide screens, so it is wider than the 720 default.
const HOME_MAX_WIDTH = 960;
// Spec 181 artboards: the routine toast sits 28 px (web) / 20 px (phone) from the bottom.
const ROUTINES_TOAST_BOTTOM_WEB = 28;
const ROUTINES_TOAST_BOTTOM_PHONE = 20;

function routineToastVariant(stock: boolean, split: boolean) {
  if (stock) {
    return split ? "stock" : "stockCompact";
  }

  return split ? "home" : "homeCompact";
}

function Wide({ vm }: AdaptiveViewProps<HomeVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const rowStyle = vm.isSplitLayout ? styles.split : styles.stack;
  const columnStyle = vm.isSplitLayout ? styles.column : undefined;
  // Spec 154 FR 3, 22, 23: the server says where the trip section goes; while it loads it keeps the last place.
  const { travel } = vm;
  const travelPlacement = travel.placement ?? travel.lastPlacement;
  const travelSection =
    travel.data || (travel.isLoading && travel.lastPlacement) ? (
      <Section
        actionInset
        actionLabel={
          travel.data?.hasMore
            ? t("home.travel.seeAllCount", { count: travel.data.seeAllCount })
            : t("home.travel.seeAll")
        }
        onActionPress={travel.onSeeAll}
        testID={homeTestIds.travelSection}
        title={t("home.travel.title")}
      >
        <TravelSection isSplitLayout={vm.isSplitLayout} travel={travel} />
      </Section>
    ) : null;

  // Spec 181 FR 17-18: right above Finance (after the Trip section when that one is on top); it hides on error and
  // shows a skeleton only where the cache last saw it.
  const { routines } = vm;
  const routinesSection =
    routines.data || (routines.isLoading && routines.lastSeen) ? (
      <Section
        actionInset
        actionLabel={t("home.routines.seeAll")}
        onActionPress={routines.onRoutinesSeeAll}
        testID={homeTestIds.routinesSection}
        title={t("home.routines.title")}
      >
        <RoutinesSection isSplitLayout={vm.isSplitLayout} routines={routines} />
      </Section>
    ) : null;

  return (
    <Screen
      maxWidth={HOME_MAX_WIDTH}
      onRefresh={vm.onRefresh}
      overlay={
        <>
          <Toast
            actionLabel={
              vm.inboxToast?.undoable ? t("financial.inbox.undo") : undefined
            }
            actionTestID={inboxTestIds.toastUndo}
            durationMs={vm.inboxToast?.durationMs}
            message={
              vm.inboxToast
                ? t(vm.inboxToast.messageKey, vm.inboxToast.params)
                : ""
            }
            onAction={vm.inboxToast?.undoable ? vm.onInboxUndo : undefined}
            onHide={vm.onInboxToastHide}
            testID={inboxTestIds.toast}
            visible={!!vm.inboxToast}
          />
          <Toast
            actionLabel={t("home.routines.undo")}
            actionTestID={homeTestIds.routinesToastUndo}
            bottom={
              vm.isSplitLayout
                ? ROUTINES_TOAST_BOTTOM_WEB
                : ROUTINES_TOAST_BOTTOM_PHONE
            }
            durationMs={routines.toast?.durationMs ?? HOME_MARK_LINGER_MS}
            hint={routines.toast?.hint}
            message={routines.toast?.message ?? ""}
            onAction={routines.toast?.undo}
            onHide={routines.dismissToast}
            testID={homeTestIds.routinesToast}
            variant={routineToastVariant(
              routines.toast?.stock === true,
              vm.isSplitLayout,
            )}
            visible={!!routines.toast}
          />
          <Toast
            icon="lock-outline"
            message={t("family.archived.readOnly")}
            onHide={vm.inboxReadOnlyToast.onHide}
            visible={vm.inboxReadOnlyToast.visible}
          />
        </>
      }
      refreshing={vm.isRefreshing}
      scroll
      testID={homeTestIds.screen}
    >
      <ScreenHeader
        actions={
          <>
            <NotificationBell />
            <ProfileButton
              name={vm.header.avatarName}
              photoUrl={vm.header.avatarPhotoUrl}
            />
          </>
        }
        overline={vm.header.overline}
        title={t(vm.header.greetingKey, vm.header.greetingParams)}
      />
      <TodaySummaryCard />
      <NotificationPermissionCard />
      <ChipGroup
        mode="single"
        onChange={vm.filter.onChange}
        options={vm.filter.options.map((option) => ({
          icon: option.archived ? "archive-outline" : undefined,
          label: option.labelKey ? t(option.labelKey) : (option.label ?? ""),
          value: option.value,
        }))}
        testID="home-filter"
        value={vm.filter.value}
      />
      {travelPlacement === "TOP" ? travelSection : null}
      {routinesSection}
      <Section
        actionInset
        actionLabel={t("home.finance.overview")}
        actionLeading={
          vm.currency.visible ? (
            <View style={styles.currency}>
              <SelectField
                closeLabel={t("common.actions.close")}
                hideLabel
                label={t("home.finance.currency")}
                onChange={vm.currency.onChange}
                options={vm.currency.options.map((code) => ({
                  label: code,
                  value: code,
                }))}
                sheetTitle={t("home.finance.currency")}
                testID={homeTestIds.financeCurrency}
                value={vm.currency.value}
              />
            </View>
          ) : undefined
        }
        onActionPress={vm.onOverviewPress}
        testID={homeTestIds.financeSection}
        title={t("home.finance.title")}
      >
        <View style={rowStyle}>
          <View style={[columnStyle, styles.stack]}>
            <FinanceBalanceCard
              currency={vm.currency.value}
              onPress={vm.onOverviewPress}
              state={vm.balance}
              withoutDestination={vm.inboxWithoutDestination}
            />
            <LowestBalanceTiles
              currency={vm.currency.value}
              onCreateAccountPress={vm.onCreateAccountPress}
              onPress={vm.onOverviewPress}
              state={vm.lowest}
            />
          </View>
          <View style={columnStyle}>
            <UpcomingList
              fill={vm.isSplitLayout}
              inbox={vm.inbox}
              inboxReadOnly={vm.inboxReadOnly}
              onAddTransactionPress={vm.onAddTransactionPress}
              onInboxDiscard={vm.onInboxDiscard}
              onInboxOpenUpcoming={vm.onInboxOpenUpcoming}
              onInboxRecord={vm.onInboxRecord}
              onInboxSeeAll={vm.onInboxSeeAll}
              onInvoicePress={vm.onInvoicePress}
              onItemPress={vm.onUpcomingItemPress}
              onSeeAllPress={vm.onUpcomingSeeAllPress}
              state={vm.upcoming}
            />
          </View>
        </View>
      </Section>
      <Section
        actionInset
        actionLabel={t("home.investments.seeAll")}
        onActionPress={vm.onInvestmentsPress}
        testID={homeTestIds.investmentsSection}
        title={t("home.investments.title")}
      >
        <InvestmentsSection
          canAddAsset={vm.canAddInvestmentAsset}
          isSplitLayout={vm.isSplitLayout}
          onAddAssetPress={vm.onInvestmentsAddAssetPress}
          onIncomePress={vm.onInvestmentsIncomePress}
          onMaturityPress={vm.onInvestmentsMaturityPress}
          onOverduePress={vm.onInvestmentsOverduePress}
          onPortfolioPress={vm.onInvestmentsPress}
          onSuggestionsPress={vm.onInvestmentsSuggestionsPress}
          state={vm.investments}
        />
      </Section>
      {travelPlacement === "TOP" ? null : travelSection}
      <Section
        actionInset
        actionLabel={t("home.stock.seeAll")}
        onActionPress={vm.onStockSeeAllPress}
        testID={homeTestIds.stockSection}
        title={t("home.stock.title")}
      >
        <PendingPurchaseBanner />
        <View style={rowStyle}>
          <View style={columnStyle}>
            <StockSummaryCard fill={vm.isSplitLayout} state={vm.stock} />
          </View>
          <View style={columnStyle}>
            <StockAttentionListCard
              fill={vm.isSplitLayout}
              onAddItemPress={vm.onAddStockItemPress}
              onRowPress={vm.onStockSeeAllPress}
              onScanPress={vm.onScanStockPress}
              state={vm.stock}
            />
          </View>
        </View>
        <View style={rowStyle}>
          <View style={columnStyle}>
            <StockShoppingListCard
              fill={vm.isSplitLayout}
              onSeeAllPress={vm.onShoppingListSeeAllPress}
              state={vm.shoppingList}
            />
          </View>
        </View>
      </Section>
    </Screen>
  );
}

export default Wide;

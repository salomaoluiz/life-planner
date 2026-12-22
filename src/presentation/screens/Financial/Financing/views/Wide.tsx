import { RefreshControl, ScrollView, View } from "react-native";

import {
  AdaptiveViewProps,
  Button,
  ChipGroup,
  EmptyState,
  ErrorState,
  StatTile,
  Text,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";

import FinancingCard from "../components/FinancingCard";
import { FinancingListVM } from "../hooks";
import { formatMoney, monthText } from "../models/financingFormat";
import useStyles from "../styles";
import financingTestIds from "../testIds";

// Spec 167 FR 29: tiles, Ativos | Quitados and the cards; one column on mobile (the cards wrap).
function Wide({ vm }: AdaptiveViewProps<FinancingListVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const month = monthText(vm.today.slice(0, 7), vm.languageTag);
  const isActive = vm.tab === "active";

  function renderBody() {
    if (vm.errorMessage && !vm.totals) {
      return (
        <ErrorState
          message={vm.errorMessage}
          onRetry={vm.onRetry}
          retryLabel={t("common.actions.tryAgain")}
        />
      );
    }
    if (vm.isLoading) {
      return <Skeleton.ListItem testID="financing-list-skeleton" />;
    }
    if (vm.isEmpty) {
      return (
        <EmptyState
          actionLabel={
            isActive ? t("financial.financing.empty.action") : undefined
          }
          icon="home-city-outline"
          message={t(
            isActive
              ? "financial.financing.empty.message"
              : "financial.financing.emptyPaid.message",
          )}
          onAction={isActive ? vm.onNew : undefined}
          testID={financingTestIds.empty}
          title={t(
            isActive
              ? "financial.financing.empty.title"
              : "financial.financing.emptyPaid.title",
          )}
        />
      );
    }

    return (
      <>
        {isActive && vm.totals ? (
          <View style={styles.tiles} testID={financingTestIds.tiles}>
            <View style={styles.tile}>
              <StatTile
                extra={{
                  text: t(
                    pluralKey(
                      "financial.financing.tiles.activeCount",
                      vm.items.length,
                    ),
                    {
                      count: vm.items.length,
                    },
                  ),
                }}
                label={t("financial.financing.tiles.totalBalance")}
                value={formatMoney(vm.totals.balance, vm.languageTag)}
              />
            </View>
            <View style={styles.tile}>
              <StatTile
                extra={{ text: t("financial.financing.tiles.becomeToRecord") }}
                label={t("financial.financing.tiles.monthInstallments", {
                  month,
                })}
                value={formatMoney(vm.totals.nextInstallments, vm.languageTag)}
              />
            </View>
            <View style={styles.tile}>
              <StatTile
                extra={{
                  text: t("financial.financing.tiles.interestYearHint"),
                }}
                label={t("financial.financing.tiles.interestYear", {
                  year: vm.today.slice(0, 4),
                })}
                value={formatMoney(vm.totals.interestPaidYear, vm.languageTag)}
              />
            </View>
          </View>
        ) : null}
        <View style={styles.cards} testID={financingTestIds.list}>
          {vm.items.map((financing) => (
            <FinancingCard
              accountName={vm.accountNames.get(financing.accountId)}
              financing={financing}
              key={financing.id}
              languageTag={vm.languageTag}
              onPress={vm.onOpen}
              today={vm.today}
            />
          ))}
        </View>
      </>
    );
  }

  return (
    <View style={styles.root} testID={financingTestIds.screen}>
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
        <View style={styles.toolbar}>
          <ChipGroup
            layout="scroll"
            mode="single"
            onChange={vm.onTabChange}
            options={[
              {
                label: t("financial.financing.tabs.active"),
                testID: financingTestIds.tab("active"),
                value: "active",
              },
              {
                label: t("financial.financing.tabs.paid"),
                testID: financingTestIds.tab("paid"),
                value: "paid",
              },
            ]}
            value={vm.tab}
          />
          <Button.Primary
            label={t("financial.financing.new")}
            onPress={vm.onNew}
            testID={financingTestIds.newButton}
          />
        </View>
        {renderBody()}
        <Text.Caption tone="secondary" value="" />
      </ScrollView>
    </View>
  );
}

export default Wide;

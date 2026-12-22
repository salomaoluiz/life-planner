import { RefreshControl, ScrollView, View } from "react-native";

import {
  AdaptiveViewProps,
  Button,
  Callout,
  ChipGroup,
  EmptyState,
  ErrorState,
  StatTile,
  Text,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";

import GoalCard from "../components/GoalCard";
import TripGoalCard from "../components/TripGoalCard";
import { GoalsListVM } from "../hooks";
import { formatMoney, monthText } from "../models/goalFormat";
import useStyles from "../styles";
import goalsTestIds from "../testIds";

// Spec 168 FR 25 and the "Web · Objetivos (lista)" / "Celular · Objetivos" artboards: tiles, Ativos | Arquivados,
// the cards and the trip goals; one column on mobile (the cards wrap).
function Wide({ vm }: AdaptiveViewProps<GoalsListVM>) {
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
      return <Skeleton.ListItem testID="goals-list-skeleton" />;
    }
    if (vm.isEmpty) {
      return (
        <EmptyState
          actionLabel={isActive ? t("financial.goals.new") : undefined}
          icon="piggy-bank-outline"
          message={t(
            isActive
              ? "financial.goals.emptyMessage"
              : "financial.goals.emptyArchivedMessage",
          )}
          onAction={isActive ? vm.onNew : undefined}
          testID={goalsTestIds.empty}
          title={t(
            isActive
              ? "financial.goals.empty"
              : "financial.goals.emptyArchived",
          )}
        />
      );
    }

    return (
      <>
        {isActive && vm.totals ? (
          <View style={styles.tiles} testID={goalsTestIds.tiles}>
            <View style={styles.tile}>
              <StatTile
                extra={{
                  text: t(
                    pluralKey(
                      "financial.goals.tiles.savedExtra",
                      vm.items.length,
                    ),
                    {
                      count: vm.items.length,
                      target: formatMoney(vm.totals.target, vm.languageTag),
                    },
                  ),
                }}
                label={t("financial.goals.tiles.saved")}
                value={formatMoney(vm.totals.saved, vm.languageTag)}
              />
            </View>
            <View style={styles.tile}>
              <StatTile
                extra={{
                  text: t("financial.goals.tiles.monthAmountExtra", {
                    amount: formatMoney(
                      vm.totals.cameInThisMonth,
                      vm.languageTag,
                    ),
                  }),
                }}
                label={t("financial.goals.tiles.monthAmount", { month })}
                value={formatMoney(vm.totals.neededThisMonth, vm.languageTag)}
              />
            </View>
            <View style={styles.tile}>
              <StatTile
                extra={{
                  text: t(
                    pluralKey(
                      "financial.goals.tiles.leftExtra",
                      vm.totals.openItems,
                    ),
                    { count: vm.totals.openItems },
                  ),
                }}
                label={t("financial.goals.tiles.left")}
                value={formatMoney(vm.totals.leftThisMonth, vm.languageTag)}
              />
            </View>
          </View>
        ) : null}
        <View style={styles.cards} testID={goalsTestIds.list}>
          {vm.items.map((goal) => (
            <GoalCard
              goal={goal}
              key={goal.id}
              languageTag={vm.languageTag}
              onArchive={vm.onArchive}
              onChangeDeadline={vm.onChangeDeadline}
              onOpen={vm.onOpen}
              onReactivate={vm.onReactivate}
              today={vm.today}
            />
          ))}
          {isActive
            ? vm.tripGoals.map((trip) => (
                <TripGoalCard
                  key={trip.tripId}
                  languageTag={vm.languageTag}
                  onPress={vm.onOpenTrip}
                  trip={trip}
                />
              ))
            : null}
        </View>
      </>
    );
  }

  return (
    <View style={styles.root} testID={goalsTestIds.screen}>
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
                label: t("financial.goals.tabs.active"),
                testID: goalsTestIds.tab("active"),
                value: "active",
              },
              {
                label: t("financial.goals.tabs.archived"),
                testID: goalsTestIds.tab("archived"),
                value: "archived",
              },
            ]}
            value={vm.tab}
          />
          <Button.Primary
            label={t("financial.goals.new")}
            onPress={vm.onNew}
            testID={goalsTestIds.newButton}
          />
        </View>
        {vm.errorMessageKey ? (
          <Callout tone="expense">
            <Text.Caption tone="expense" value={t(vm.errorMessageKey)} />
          </Callout>
        ) : null}
        {renderBody()}
      </ScrollView>
    </View>
  );
}

export default Wide;

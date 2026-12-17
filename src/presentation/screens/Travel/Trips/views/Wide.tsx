import { View } from "react-native";

import {
  AdaptiveViewProps,
  Button,
  Checkbox,
  EmptyState,
  ErrorState,
  Fab,
  Screen,
  SegmentedControl,
  Text,
  useDensity,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import SectionHeader from "@screens/Travel/Layout/components/SectionHeader";
import TripUIModel from "@screens/Travel/models/TripUIModel";
import travelTestIds from "@screens/Travel/testIds";

import IdeaCard from "../components/IdeaCard";
import InProgressCard from "../components/InProgressCard";
import TripCard from "../components/TripCard";
import { TripsVM } from "../hooks";
import useStyles from "../styles";

function Wide({ vm }: AdaptiveViewProps<TripsVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const compact = useDensity().density === "compact";

  function renderCard(model: TripUIModel) {
    return (
      <View key={model.id} style={compact ? undefined : styles.gridItem}>
        <TripCard
          compact={compact}
          model={model}
          onPress={vm.onTripPress}
          showOwnerChip={vm.showOwnerChip}
        />
      </View>
    );
  }

  function renderUpcoming() {
    if (vm.upcoming.length === 0) {
      return (
        <Text.Body
          testID={travelTestIds.list.empty}
          tone="secondary"
          value={t("travel.list.emptyUpcoming")}
        />
      );
    }

    return (
      <View style={compact ? styles.list : styles.grid}>
        {vm.upcoming.map(renderCard)}
      </View>
    );
  }

  function renderPast() {
    return (
      <View style={styles.section}>
        {vm.counts.cancelled > 0 ? (
          <Checkbox
            checked={vm.showCancelled}
            label={t("travel.list.showCancelled", {
              count: vm.counts.cancelled,
            })}
            onChange={() => vm.onShowCancelledChange(!vm.showCancelled)}
            testID={travelTestIds.list.cancelled}
          />
        ) : null}
        {vm.pastGroups.length === 0 ? (
          <Text.Body
            testID={travelTestIds.list.empty}
            tone="secondary"
            value={t("travel.list.emptyPast")}
          />
        ) : (
          vm.pastGroups.map((group) => (
            <View key={group.year} style={styles.yearBlock}>
              <Text.Overline value={group.year} />
              <View style={compact ? styles.list : styles.grid}>
                {group.items.map(renderCard)}
              </View>
            </View>
          ))
        )}
      </View>
    );
  }

  function renderIdeas() {
    if (vm.ideas.length === 0) {
      return (
        <EmptyState
          actionLabel={t("travel.list.newIdea")}
          icon="airplane"
          message={t("travel.list.emptyIdeasBody")}
          onAction={vm.onNewIdeaPress}
          testID={travelTestIds.list.empty}
          title={t("travel.list.emptyIdeasTitle")}
        />
      );
    }

    return (
      <View style={styles.section}>
        <Text.Body tone="secondary" value={t("travel.list.ideasSubtitle")} />
        <View style={compact ? styles.list : styles.grid}>
          {vm.ideas.map((model) => (
            <View key={model.id} style={compact ? undefined : styles.gridItem}>
              <IdeaCard
                compact={compact}
                model={model}
                onPlanPress={vm.onPlanPress}
                onPress={vm.onTripPress}
                showOwnerChip={vm.showOwnerChip}
              />
            </View>
          ))}
        </View>
      </View>
    );
  }

  function renderTab() {
    if (vm.tab === "upcoming") {
      return renderUpcoming();
    }

    return vm.tab === "past" ? renderPast() : renderIdeas();
  }

  function renderBody() {
    if (vm.isLoading) {
      return <Skeleton.Card testID={travelTestIds.list.loading} />;
    }
    if (vm.errorKey) {
      return (
        <ErrorState
          message={t(vm.errorKey)}
          onRetry={vm.onRetry}
          retryLabel={t("common.actions.tryAgain")}
          testID={travelTestIds.list.error}
        />
      );
    }

    // Spec 164 FR 11: the tabs stay available when there is no trip at all, so the Ideas tab (and its own empty state)
    // can be opened from the first visit; the Upcoming/Past first-time empty state keeps its invitation below them.
    const firstEmpty = vm.isEmpty && vm.tab !== "ideas";

    return (
      <>
        {vm.inProgress.length > 0 && vm.tab === "upcoming" ? (
          <View style={styles.section} testID={travelTestIds.list.inProgress}>
            <Text.Overline value={t("travel.list.inProgress")} />
            {vm.inProgress.map((model) => (
              <InProgressCard
                key={model.id}
                model={model}
                onPress={vm.onTripPress}
                showOwnerChip={vm.showOwnerChip}
              />
            ))}
          </View>
        ) : null}
        <SegmentedControl
          accessibilityLabel={t("travel.list.tabsLabel")}
          onChange={vm.onTabChange}
          options={[
            {
              label: t("travel.list.upcoming", { count: vm.counts.upcoming }),
              value: "upcoming",
            },
            {
              label: t("travel.list.past", { count: vm.counts.past }),
              value: "past",
            },
            {
              label: t("travel.list.ideas", { count: vm.counts.ideas }),
              testID: travelTestIds.list.ideasTab,
              value: "ideas",
            },
          ]}
          testID={travelTestIds.list.tabs}
          value={vm.tab}
        />
        {firstEmpty ? (
          <EmptyState
            actionLabel={t("travel.list.new")}
            icon="airplane"
            message={t("travel.list.emptyBody")}
            onAction={vm.onNewPress}
            testID={travelTestIds.list.empty}
            title={t("travel.list.emptyTitle")}
          />
        ) : (
          renderTab()
        )}
        {vm.canLoadMore ? (
          <Button.Secondary
            label={t("travel.list.loadMore")}
            loading={vm.isLoadingMore}
            onPress={vm.onLoadMore}
            testID={travelTestIds.list.loadMore}
          />
        ) : null}
      </>
    );
  }

  const ideasTab = vm.tab === "ideas";

  return (
    <>
      <Screen scroll testID={travelTestIds.list.screen}>
        <View style={styles.screen}>
          <SectionHeader
            actions={
              <View style={styles.headerActions}>
                {ideasTab ? (
                  <Button.Secondary
                    icon="plus"
                    label={t("travel.list.new")}
                    onPress={vm.onNewPress}
                    testID={travelTestIds.list.new}
                  />
                ) : (
                  <Button.Primary
                    icon="plus"
                    label={t("travel.list.new")}
                    onPress={vm.onNewPress}
                    testID={travelTestIds.list.new}
                  />
                )}
                {ideasTab && !compact ? (
                  <Button.Primary
                    icon="plus"
                    label={t("travel.list.newIdea")}
                    onPress={vm.onNewIdeaPress}
                    testID={travelTestIds.list.newIdea}
                  />
                ) : null}
              </View>
            }
            section="trips"
          />
          {renderBody()}
        </View>
      </Screen>
      {ideasTab && compact ? (
        <Fab
          label={t("travel.list.newIdea")}
          onPress={vm.onNewIdeaPress}
          testID={travelTestIds.list.newIdea}
        />
      ) : null}
    </>
  );
}

export default Wide;

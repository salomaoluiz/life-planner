import { View } from "react-native";

import {
  AdaptiveViewProps,
  Button,
  ChipGroup,
  EmptyState,
  EmptyTemplates,
  ErrorState,
  Fab,
  Screen,
  Text,
  useDensity,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import DeleteRoutineConfirm from "@screens/Routine/components/DeleteRoutineConfirm";
import SectionHeader from "@screens/Routine/Layout/components/SectionHeader";
import routineTestIds from "@screens/Routine/testIds";

import RoutineCard from "../components/RoutineCard";
import { RoutinesListVM } from "../hooks";
import useStyles from "../styles";

const ids = routineTestIds.list;

function Wide({ vm }: AdaptiveViewProps<RoutinesListVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const compact = useDensity().density === "compact";

  function renderCards() {
    return (
      <View style={compact ? styles.list : styles.grid}>
        {vm.cards.map((model) => (
          <View key={model.id} style={compact ? undefined : styles.gridItem}>
            <RoutineCard
              busy={vm.preparingDeleteId === model.id}
              compact={compact}
              model={model}
              onDelete={vm.onDeletePress}
              onPress={vm.onCardPress}
              onReactivate={vm.onReactivate}
            />
          </View>
        ))}
      </View>
    );
  }

  function renderChips() {
    if (!vm.showChips) {
      return null;
    }

    return (
      <View style={styles.chips} testID={ids.chips}>
        <ChipGroup
          label={t("routines.list.chips")}
          layout="scroll"
          mode="single"
          onChange={vm.onFilterChange}
          options={vm.chips.map((chip) => ({
            label: chip.label,
            testID: chip.testID,
            value: chip.value,
          }))}
          testID={ids.chips}
          value={vm.filter}
        />
      </View>
    );
  }

  function renderBody() {
    if (vm.isLoading) {
      return <Skeleton.Card testID={ids.loading} />;
    }

    if (vm.errorKey) {
      return (
        <ErrorState
          message={t(vm.errorKey)}
          onRetry={vm.onRetry}
          retryLabel={t("common.actions.tryAgain")}
          testID={ids.error}
        />
      );
    }

    if (vm.isEmpty && vm.hasNoRoutines && !vm.archived) {
      return (
        <EmptyTemplates
          allLabel={t("routines.empty.allTemplates")}
          allTestID={ids.emptyTemplates}
          body={t("routines.empty.body")}
          compact={compact}
          onAll={vm.onTemplatesPress}
          onGroup={vm.onGroupTile}
          onScratch={vm.onScratch}
          scratchLabel={t("routines.empty.scratch")}
          scratchTestID={ids.emptyScratch}
          testID={ids.empty}
          tiles={vm.groupTiles}
          title={t("routines.empty.title")}
        />
      );
    }

    if (vm.isEmpty) {
      return vm.archived ? (
        <Text.Body
          testID={ids.empty}
          tone="secondary"
          value={t("routines.list.emptyArchived")}
        />
      ) : (
        <EmptyState
          actionLabel={t("routines.list.new")}
          icon="repeat"
          message={t("routines.list.emptyBody")}
          onAction={vm.onNewPress}
          testID={ids.empty}
          title={t("routines.list.emptyTitle")}
        />
      );
    }

    return (
      <>
        {renderCards()}
        {vm.canLoadMore ? (
          <Button.Secondary
            label={t("routines.list.loadMore")}
            loading={vm.isLoadingMore}
            onPress={vm.onLoadMore}
            testID={ids.loadMore}
          />
        ) : null}
      </>
    );
  }

  const archivedLabel = vm.archived
    ? t("routines.list.activeLink")
    : t("routines.list.archived", { count: vm.archivedCount });

  return (
    <>
      <Screen scroll testID={ids.screen}>
        <View style={styles.screen}>
          <SectionHeader
            actions={
              compact ? undefined : (
                <>
                  <Button.Secondary
                    label={t("routines.list.templates")}
                    onPress={vm.onTemplatesPress}
                    size="detail"
                    strong
                    testID={ids.templates}
                  />
                  <Button.Primary
                    label={t("routines.list.new")}
                    onPress={vm.onNewPress}
                    size="detail"
                    strong
                    testID={ids.new}
                  />
                </>
              )
            }
            section="routines"
            title={vm.archived ? t("routines.list.archivedTitle") : undefined}
          />
          <View style={styles.chips}>
            <View style={styles.chipsSpacer}>{renderChips()}</View>
            {compact ? (
              <Button.Ghost
                inline
                label={t("routines.list.templates")}
                onPress={vm.onTemplatesPress}
                testID={ids.templates}
              />
            ) : null}
            {vm.archived || vm.archivedCount > 0 ? (
              <Button.Ghost
                inline
                label={archivedLabel}
                onPress={vm.onArchivedToggle}
                testID={ids.archivedLink}
              />
            ) : null}
          </View>
          {vm.actionError ? (
            <Text.Caption tone="expense" value={t(vm.actionError)} />
          ) : null}
          {renderBody()}
        </View>
      </Screen>
      {compact && !vm.archived && !vm.isEmpty ? (
        <Fab
          extended
          label={t("routines.list.newShort")}
          onPress={vm.onNewPress}
          testID={ids.new}
        />
      ) : null}
      {vm.deleting ? (
        <DeleteRoutineConfirm
          comments={vm.deleting.comments}
          count={vm.deleting.routine.taskCount}
          layout="dialog"
          loading={vm.isMutating}
          marks={vm.deleting.marks}
          name={vm.deleting.routine.name}
          onCancel={vm.onDeleteCancel}
          onDelete={vm.onDeleteConfirm}
          visible
        />
      ) : null}
    </>
  );
}

export default Wide;

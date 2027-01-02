import { Fragment } from "react";
import { View } from "react-native";

import {
  AdaptiveViewProps,
  Button,
  Callout,
  Card,
  ConfirmDialog,
  Divider,
  ErrorState,
  Fab,
  IconButton,
  IconTile,
  Screen,
  StickyActionBar,
  Text,
  Toast,
  UnderlineTabs,
  useDensity,
  WarnPanel,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import DeleteRoutineConfirm from "@screens/Routine/components/DeleteRoutineConfirm";
import OwnerBadge from "@screens/Routine/components/OwnerBadge";
import RoutineMenu, {
  RoutineMenuItem,
} from "@screens/Routine/components/RoutineMenu";
import { flashText } from "@screens/Routine/hooks/routineFlash";
import routineTestIds from "@screens/Routine/testIds";

import ArchivedTasksRow from "../components/ArchivedTasksRow";
import ExpensesTab from "../components/ExpensesTab";
import RoomFilterChips from "../components/RoomFilterChips";
import TaskRow from "../components/TaskRow";
import { RoutineDetailVM } from "../hooks";
import useStyles from "../styles";

const ids = routineTestIds.detail;
// The flash starts counting once the routine is on screen (not while the skeleton shows) and stays long enough to be read.
const FLASH_MS = 6000;

function Wide({ vm }: AdaptiveViewProps<RoutineDetailVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const compact = useDensity().density === "compact";
  const routine = vm.routine;

  function menuItems(): RoutineMenuItem[] {
    const items: RoutineMenuItem[] = [];

    // Spec 184: "Add tasks from a template" (active routines the user can write) and "Save as template" (any routine that is
    // not archived, also a read-only one).
    if (vm.writable) {
      items.push({
        key: "add-template",
        label: t("routines.menu.addFromTemplate"),
        onPress: vm.onAddFromTemplate,
        testID: ids.menuAddTemplate,
      });
    }

    if (vm.canSaveTemplate) {
      items.push({
        key: "save-template",
        label: t("routines.menu.saveAsTemplate"),
        onPress: vm.onSaveAsTemplate,
        testID: ids.menuSaveTemplate,
      });
    }

    if (vm.readOnly) {
      return items;
    }

    if (vm.isArchived) {
      items.push({
        key: "reactivate",
        label: t("routines.menu.reactivate"),
        onPress: vm.onReactivate,
        testID: ids.menuReactivate,
      });
    } else {
      items.push({
        key: "archive",
        label: t("routines.menu.archive"),
        onPress: vm.onArchive,
        testID: ids.menuArchive,
      });

      // A family routine never moves: the entry stays, dimmed, as the artboard shows.
      if (vm.canMove || vm.isFamily) {
        items.push({
          disabled: vm.isFamily,
          key: "move",
          label: t(
            vm.isFamily
              ? "routines.menu.moveOnlyPersonal"
              : "routines.menu.move",
          ),
          onPress: vm.onMoveRequest,
          testID: ids.menuMove,
        });
      }
    }

    items.push({
      destructive: true,
      key: "delete",
      label: t("routines.menu.delete"),
      onPress: vm.onDeleteRequest,
      testID: ids.menuDelete,
    });

    return items;
  }

  function renderMenu() {
    if (vm.readOnly && !vm.canSaveTemplate) {
      return null;
    }

    return (
      <RoutineMenu
        anchor={
          <IconButton
            accessibilityLabel={t("routines.detail.menu")}
            name="dots-horizontal"
            onPress={vm.onMenuOpen}
            testID={ids.menu}
            variant="raised"
          />
        }
        closeLabel={t("common.actions.close")}
        items={menuItems()}
        onClose={vm.onMenuClose}
        title={t("routines.detail.menu")}
        visible={vm.menuOpen}
      />
    );
  }

  // Spec 180: the bell opens "Routine notices"; it shows the muted state and is hidden for a read-only routine.
  function renderBell() {
    if (vm.readOnly) {
      return null;
    }

    return (
      <IconButton
        accessibilityLabel={t("routines.detail.notices")}
        cornerRadius={12}
        name={vm.muted ? "bell-off-outline" : "bell-outline"}
        onPress={vm.onNotices}
        selected={vm.muted}
        testID={ids.notices}
        variant="outlined"
      />
    );
  }

  function renderActions() {
    return (
      <View style={styles.headerActions}>
        {renderBell()}
        {vm.writable ? (
          <Button.Secondary
            label={t("routines.detail.edit")}
            onPress={vm.onEdit}
            testID={ids.edit}
          />
        ) : null}
        {renderMenu()}
      </View>
    );
  }

  function renderHeader() {
    if (!routine) {
      return null;
    }

    const active = vm.tasks.length;
    const archived = vm.archivedTasks.length;

    return (
      <Card>
        <View style={styles.header}>
          <IconTile
            color={routine.color}
            name={routine.icon}
            size={compact ? "xl" : "xxl"}
          />
          <View style={styles.headerText}>
            <View style={styles.titleLine}>
              <Text.Title
                accessibilityRole="header"
                numberOfLines={2}
                testID={ids.title}
                value={routine.name}
              />
              {vm.isFamily || routine.readOnly ? (
                <OwnerBadge
                  name={routine.owner.name}
                  readOnly={routine.readOnly}
                />
              ) : null}
            </View>
            {routine.description ? (
              <Text.Body value={routine.description} />
            ) : null}
            <Text.Caption
              tone="secondary"
              value={[
                t(pluralKey("routines.detail.activeTasks", active), {
                  count: active,
                }),
                archived > 0
                  ? t(pluralKey("routines.detail.archivedCount", archived), {
                      count: archived,
                    })
                  : "",
                vm.rotationCount > 0
                  ? t("routines.detail.rotation.count", {
                      count: vm.rotationCount,
                    })
                  : "",
              ]
                .filter(Boolean)
                .join(" · ")}
            />
          </View>
          {compact ? null : renderActions()}
        </View>
      </Card>
    );
  }

  function renderTasks() {
    const onPress = vm.writable ? vm.onTaskPress : undefined;

    return (
      <Card padding="none" testID={ids.screen}>
        <View style={styles.listHeader}>
          <Text.Heading value={t("routines.detail.tasksTitle")} />
          {vm.writable && !compact ? (
            <Button.Primary
              label={t("routines.detail.newTask")}
              onPress={vm.onNewTask}
              testID={ids.newTask}
            />
          ) : null}
        </View>
        <RoomFilterChips
          chips={vm.roomChips}
          compact={compact}
          onChange={vm.onRoomFilterChange}
          value={vm.roomFilter}
        />
        {vm.tasks.length === 0 ? (
          <View style={styles.empty} testID={ids.empty}>
            <Text.Body
              tone="secondary"
              value={t("routines.detail.emptyTasks")}
            />
            {vm.writable ? (
              <Button.Secondary
                label={t("routines.detail.newTask")}
                onPress={vm.onNewTask}
              />
            ) : null}
          </View>
        ) : (
          vm.tasks.map((model) => (
            <Fragment key={model.id}>
              <Divider />
              <TaskRow
                alert={vm.alertLines[model.id]}
                compact={compact}
                model={model}
                onPress={onPress}
                onTurns={vm.onTurns}
                onViewHistory={vm.onViewHistory}
                room={vm.roomOf(model.roomId)}
              />
            </Fragment>
          ))
        )}
        {vm.archivedTasks.length > 0 ? (
          <>
            <Divider />
            <ArchivedTasksRow
              expanded={vm.archivedOpen}
              onReactivate={vm.writable ? vm.onReactivateTask : undefined}
              onToggle={vm.onArchivedToggle}
              onViewHistory={vm.onViewHistory}
              tasks={vm.archivedTasks}
            />
          </>
        ) : null}
      </Card>
    );
  }

  function renderBanner() {
    if (!routine) {
      return null;
    }

    if (routine.readOnly) {
      return (
        <Callout testID={ids.banner} tone="warning">
          <Text.Caption value={t("routines.archived.readOnly")} />
        </Callout>
      );
    }

    return vm.isArchived ? (
      <Callout testID={ids.banner} tone="warning">
        <Text.Caption value={t("routines.archived.banner")} />
      </Callout>
    ) : null;
  }

  function renderTabs() {
    return (
      <UnderlineTabs
        accessibilityLabel={t("routines.expenses.tabs")}
        onSelect={vm.onTabChange}
        selected={vm.tab}
        size={compact ? "compact" : "default"}
        tabs={[
          {
            id: "tasks",
            label: t("routines.detail.tab.tasks"),
            testID: ids.tab.tasks,
          },
          {
            id: "expenses",
            label: t("routines.detail.tab.expenses"),
            testID: ids.tab.expenses,
          },
        ]}
        testID={ids.tabs}
      />
    );
  }

  // The wide delete confirmation is a box beside the list; it shows on both tabs (above the expenses).
  function renderInlineDelete() {
    return routine && !compact && vm.confirm === "delete" ? (
      <DeleteRoutineConfirm
        comments={vm.commentTotal}
        count={vm.taskTotal}
        layout="inline"
        linkedExpenses={vm.linkedExpenseCount}
        loading={vm.isMutating}
        marks={vm.markTotal}
        name={routine.name}
        onArchive={vm.isArchived ? undefined : vm.onArchive}
        onCancel={vm.onConfirmCancel}
        onDelete={vm.onDeleteConfirm}
        visible
      />
    ) : null;
  }

  function renderExpenses() {
    return routine ? (
      <>
        {renderInlineDelete()}
        <ExpensesTab
          initialMonth={vm.initialMonth}
          onLink={vm.onLinkExpenses}
          routineId={routine.id}
          tasks={vm.taskRefs}
          writable={vm.writable}
        />
      </>
    ) : null;
  }

  function renderTasksTab() {
    const inline = !compact && vm.confirm === "delete";

    return (
      <View style={styles.body}>
        <View style={styles.list}>{renderTasks()}</View>
        {inline && routine ? (
          <View style={styles.aside}>{renderInlineDelete()}</View>
        ) : null}
      </View>
    );
  }

  function renderBody() {
    if (vm.isLoading) {
      return <Skeleton.Card testID={ids.loading} />;
    }

    if (vm.errorKey || !routine) {
      return (
        <ErrorState
          message={t(vm.errorKey ?? "routines.detail.error")}
          onRetry={vm.onRetry}
          retryLabel={t("common.actions.tryAgain")}
          testID={ids.error}
        />
      );
    }

    return (
      <>
        {renderBanner()}
        {renderHeader()}
        {vm.stockCleared ? (
          <WarnPanel
            lines={vm.stockCleared.lines.map((line) => ({
              testID: routineTestIds.moveToFamily.stockCleared(line.taskId),
              text: line.text,
            }))}
            testID={routineTestIds.moveToFamily.stockClearedPanel}
            title={vm.stockCleared.title}
            tone="confirm"
          />
        ) : null}
        {vm.actionError ? (
          <Text.Caption tone="expense" value={t(vm.actionError)} />
        ) : null}
        {renderTabs()}
        {vm.tab === "expenses" ? renderExpenses() : renderTasksTab()}
      </>
    );
  }

  return (
    <>
      <Screen scroll testID={ids.screen}>
        <View style={styles.screen}>
          <View style={styles.topBar}>
            <Button.Ghost
              icon="arrow-left"
              inline
              label={t("routines.detail.back")}
              onPress={vm.onBack}
              testID={ids.back}
            />
            {compact && routine ? renderActions() : null}
          </View>
          {renderBody()}
        </View>
      </Screen>
      <Toast
        durationMs={FLASH_MS}
        icon="check"
        key={vm.flash ? `${vm.flash.message}-${vm.flash.count}` : "none"}
        message={vm.flash ? flashText(vm.flash, t) : ""}
        onHide={vm.onFlashDismiss}
        testID={ids.toast}
        visible={vm.flash !== null && Boolean(routine)}
      />
      {compact && vm.writable && vm.tab === "tasks" ? (
        <Fab
          extended
          label={t("routines.detail.newTaskShort")}
          onPress={vm.onNewTask}
          testID={ids.newTask}
        />
      ) : null}
      {compact && vm.writable && vm.tab === "expenses" ? (
        <StickyActionBar>
          <Button.Primary
            fullWidth
            label={t("routines.expenses.linkShort")}
            onPress={vm.onLinkExpenses}
            size="dialog"
            strong
            testID={routineTestIds.expenses.link}
          />
        </StickyActionBar>
      ) : null}
      {routine && compact && vm.confirm === "delete" ? (
        <DeleteRoutineConfirm
          comments={vm.commentTotal}
          count={vm.taskTotal}
          layout="dialog"
          linkedExpenses={vm.linkedExpenseCount}
          loading={vm.isMutating}
          marks={vm.markTotal}
          name={routine.name}
          onArchive={vm.isArchived ? undefined : vm.onArchive}
          onCancel={vm.onConfirmCancel}
          onDelete={vm.onDeleteConfirm}
          visible
        />
      ) : null}
      {routine && vm.confirm === "move" ? (
        <ConfirmDialog
          cancelLabel={t("common.actions.cancel")}
          closeLabel={t("common.actions.close")}
          confirmLabel={t("routines.move.confirm")}
          loading={vm.isMutating}
          message={[
            t("routines.move.confirmSingle", {
              family: vm.moveFamilyName,
              name: routine.name,
            }),
            vm.moveHasStockLinks ? t("routines.move.stockNote") : "",
          ]
            .filter(Boolean)
            .join(" ")}
          onCancel={vm.onConfirmCancel}
          onConfirm={vm.onMoveConfirm}
          testID={routineTestIds.move.confirm}
          title={t("routines.move.title")}
          visible
        />
      ) : null}
    </>
  );
}

export default Wide;

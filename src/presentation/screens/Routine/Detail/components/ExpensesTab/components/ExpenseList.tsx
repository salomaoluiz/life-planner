import { View } from "react-native";

import { Button, EmptyState, ErrorState, ExpenseRow, Text } from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import RoutineMenu, {
  RoutineMenuItem,
} from "@screens/Routine/components/RoutineMenu";
import routineTestIds from "@screens/Routine/testIds";

import { ExpensesTabVM } from "../hooks";
import { ExpenseRowModel } from "../models/expenseRows";
import useStyles from "../styles";

export interface ExpenseListProps {
  compact?: boolean;
  vm: ExpensesTabVM;
}

const ids = routineTestIds.expenses;

// Spec 187 FR 15, 18, 19: the rows of the month (a split is its parts), each with its menu (open in Finances, change task, unlink)
// and, on the wide layout, the unlink button; then "Load more". Loading, error and the empty month take the place of the rows.
function ExpenseList({ compact, vm }: ExpenseListProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  function menuItems(row: ExpenseRowModel): RoutineMenuItem[] {
    const items: RoutineMenuItem[] = [];

    if (row.canOpen) {
      items.push({
        key: "open",
        label: t("routines.expenses.menu.open"),
        onPress: () => vm.onOpen(row),
        testID: ids.menu.open,
      });
    }

    if (vm.canWrite && row.canRemove) {
      items.push(
        {
          key: "changeTask",
          label: t("routines.expenses.menu.changeTask"),
          onPress: () => vm.onChangeTask(row),
          testID: ids.menu.changeTask,
        },
        {
          destructive: true,
          key: "unlink",
          label: t("routines.expenses.menu.unlink"),
          onPress: () => vm.onUnlink(row),
          testID: ids.menu.unlink,
        },
      );
    }

    return items;
  }

  if (vm.isLoading) {
    return <Skeleton.Card testID={`${ids.panel}.loading`} />;
  }

  if (vm.loadError && vm.rows.length === 0) {
    return (
      <ErrorState
        message={t("routines.expenses.error")}
        onRetry={vm.onRetry}
        retryLabel={t("common.actions.tryAgain")}
        testID={ids.error}
      />
    );
  }

  if (vm.isNeverLinked) {
    return (
      <EmptyState
        actionLabel={
          vm.canLink ? t("routines.expenses.emptyAction") : undefined
        }
        message={t("routines.expenses.empty")}
        onAction={vm.canLink ? vm.onLink : undefined}
        testID={ids.empty}
        title={t("routines.expenses.title")}
      />
    );
  }

  if (vm.isEmpty) {
    return (
      <View style={styles.note}>
        <Text.Caption
          tone="secondary"
          value={t("routines.expenses.monthEmpty")}
        />
      </View>
    );
  }

  return (
    <>
      {vm.rows.map((row, index) => {
        const items = menuItems(row);
        const unlinkable = vm.canWrite && row.canRemove;

        return (
          <ExpenseRow
            amount={row.amount}
            compactMeta={row.compactMeta}
            date={row.date}
            description={row.description}
            first={index === 0}
            key={row.id}
            menuLabel={t("routines.expenses.row.actions")}
            menuWrap={(button) => (
              <RoutineMenu
                anchor={button}
                closeLabel={t("common.actions.close")}
                items={items}
                onClose={vm.onMenuClose}
                title={row.description}
                variant="task"
                visible={vm.menuRowId === row.id}
              />
            )}
            meta={row.meta}
            onMenu={items.length > 0 ? () => vm.onMenuOpen(row) : undefined}
            onUnlink={unlinkable ? () => vm.onUnlink(row) : undefined}
            planned={row.planned}
            plannedLabel={t("routines.expenses.planned")}
            size={compact ? "compact" : "wide"}
            task={row.task}
            testID={ids.row(row.id)}
            unlinkLabel={t("routines.expenses.row.unlink")}
          />
        );
      })}
      {vm.hasMore ? (
        <View style={styles.more}>
          <Button.Ghost
            label={t("routines.expenses.loadMore")}
            loading={vm.isLoadingMore}
            onPress={vm.onLoadMore}
            testID={ids.loadMore}
          />
        </View>
      ) : null}
    </>
  );
}

export default ExpenseList;

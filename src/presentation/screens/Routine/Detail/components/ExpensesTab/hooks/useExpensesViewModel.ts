import { useEffect, useRef, useState } from "react";

import { routineKeys } from "@application/queryKeys/routineKeys";
import { useCases } from "@application/useCases";
import {
  RoutineExpenseCategory,
  RoutineExpenseItem,
  RoutineExpenseScope,
} from "@domain/entities/routine/RoutineExpenseEntities";
import {
  isMonthAllowed,
  monthOfDate,
  monthOptions,
} from "@domain/services/routine/expenseMonths";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import { useTranslation, useTranslationLocale } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import { setRoutineFlash } from "@screens/Routine/hooks/routineFlash";
import { localToday } from "@screens/Routine/models/dates";
import { routineErrorKey } from "@screens/Routine/models/routineErrors";

import { monthBars, taskBars } from "../models/expenseBars";
import { ExpenseRowModel, expenseRows } from "../models/expenseRows";
import { expenseTiles, monthLabel, Translate } from "../models/expenseTiles";

export interface ExpensesViewModelParams {
  // The tab is open: the expenses are read only then (the detail mounts with the Tasks tab and makes no extra request).
  active: boolean;
  // `YYYY-MM` of the deep link; read once, never written back (no `setParams`).
  initialMonth?: string;
  routineId: string;
  tasks: { archivedAt: null | string; id: string; name: string }[];
  // The viewer can link and unlink (not read only, routine not archived).
  writable: boolean;
}

export type ExpensesVM = ReturnType<typeof useExpensesViewModel>;

interface MorePages {
  categories: Record<string, RoutineExpenseCategory>;
  cursor: null | string;
  forKey: string;
  items: RoutineExpenseItem[];
  tasks: Record<string, string>;
}

// The write the dialogs are collecting the answers of: the row, what to do and the scope once it was asked.
interface Pending {
  kind: "changeTask" | "unlink";
  row: ExpenseRowModel;
  scope?: RoutineExpenseScope;
}

export default useExpensesViewModel;

// Spec 187 FR 14-19 (building blocks of the Expenses tab, wired by the screen in FS3): the month (a local state started from the
// deep link), the first page read only while the tab is open, "Load more" pages appended and dropped by a new month or a write,
// the summary kept from the first page, the tiles, the rows and the bars as UI models, and the row actions (open in Finances,
// change task, unlink) with the scope question for a plan or series row.
function useExpensesViewModel(params: ExpensesViewModelParams) {
  const { t } = useTranslation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const { openModal } = useModalNavigation();
  const [currentMonth] = useState(() => monthOfDate(localToday()));
  const [month, setMonth] = useState(() =>
    params.initialMonth && isMonthAllowed(params.initialMonth, currentMonth)
      ? params.initialMonth
      : currentMonth,
  );
  const [version, setVersion] = useState(0);
  const [more, setMore] = useState<MorePages | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState(false);
  const [menuRowId, setMenuRowId] = useState<string>();
  const [monthMenuOpen, setMonthMenuOpen] = useState(false);
  const [pending, setPending] = useState<Pending>();
  const [dialog, setDialog] = useState<"scope" | "task">();
  const pageKey = `${month}|${version}`;
  const pageKeyRef = useRef(pageKey);
  pageKeyRef.current = pageKey;
  const first = useQuery({
    cacheKey: routineKeys.expenses(params.routineId, month),
    enabled: params.active && !!params.routineId,
    fetch: async () =>
      useCases.getRoutineExpensesUseCase.execute({
        month,
        routineId: params.routineId,
      }),
    keepPreviousData: true,
  });
  const change = useMutation({
    cacheKey: [useCases.changeRoutineExpenseTaskUseCase.uniqueName],
    fetch: async (input: {
      row: ExpenseRowModel;
      scope?: RoutineExpenseScope;
      taskId: null | string;
    }) =>
      useCases.changeRoutineExpenseTaskUseCase.execute({
        routineId: params.routineId,
        rowId: input.row.id,
        scope: input.scope,
        taskId: input.taskId,
      }),
  });
  const unlink = useMutation({
    cacheKey: [useCases.unlinkRoutineExpenseUseCase.uniqueName],
    fetch: async (input: {
      row: ExpenseRowModel;
      scope?: RoutineExpenseScope;
    }) =>
      useCases.unlinkRoutineExpenseUseCase.execute({
        routineId: params.routineId,
        rowId: input.row.id,
        scope: input.scope,
      }),
  });

  // A new month or a write drops the extra pages (the first page is a new query).
  useEffect(() => {
    setMore(null);
    setMoreError(false);
  }, [pageKey]);

  useEffect(() => {
    if (unlink.status !== "success") {
      return;
    }

    afterWrite("routines.expenses.flash.unlinked");
  }, [unlink.status]);

  useEffect(() => {
    if (change.status !== "success") {
      return;
    }

    afterWrite("routines.expenses.flash.taskChanged");
  }, [change.status]);

  function afterWrite(
    message:
      | "routines.expenses.flash.taskChanged"
      | "routines.expenses.flash.unlinked",
  ) {
    void invalidateRoutines({ finance: true });
    setRoutineFlash({ message });
    setVersion((current) => current + 1);
    setPending(undefined);
    setDialog(undefined);
  }

  const page = first.data;
  const extra = more?.forKey === pageKey ? more : null;
  const categories = { ...page?.categories, ...extra?.categories };
  const taskNames: Record<string, string> = {
    ...Object.fromEntries(params.tasks.map((task) => [task.id, task.name])),
    ...page?.tasks,
    ...extra?.tasks,
  };
  const items = [...(page?.items ?? []), ...(extra?.items ?? [])];
  const nextCursor = extra ? extra.cursor : (page?.nextCursor ?? null);
  const translate = t as Translate;
  const rows = expenseRows(
    items,
    categories,
    taskNames,
    languageTag,
    translate,
  );
  const summary = page?.summary;
  const tiles = summary
    ? expenseTiles(summary, month, currentMonth, languageTag, translate)
    : undefined;

  async function onLoadMore() {
    if (!nextCursor || isLoadingMore) {
      return;
    }
    const requested = pageKey;
    setIsLoadingMore(true);
    setMoreError(false);

    try {
      const next = await useCases.getRoutineExpensesUseCase.execute({
        cursor: nextCursor,
        month,
        routineId: params.routineId,
      });

      if (pageKeyRef.current !== requested) {
        return;
      }
      setMore((current) => {
        const base = current?.forKey === requested ? current : null;

        return {
          categories: { ...base?.categories, ...next.categories },
          cursor: next.nextCursor,
          forKey: requested,
          items: [...(base?.items ?? []), ...next.items],
          tasks: { ...base?.tasks, ...next.tasks },
        };
      });
    } catch {
      setMoreError(true);
    } finally {
      setIsLoadingMore(false);
    }
  }

  function onMonthChange(next: string) {
    setMonthMenuOpen(false);

    if (isMonthAllowed(next, currentMonth)) {
      setMonth(next);
    }
  }

  // "Open in Finances": the menu closes first, then the finance form opens over the detail, so the push runs inside a timeout.
  function onOpen(row: ExpenseRowModel) {
    setMenuRowId(undefined);

    if (!row.canOpen) {
      return;
    }
    setTimeout(() => {
      if (row.item.groupType === "SPLIT") {
        openModal("add_new_transaction", { splitId: row.item.groupId });
      } else {
        openModal("add_new_transaction", { id: row.id });
      }
    }, 0);
  }

  function onUnlink(row: ExpenseRowModel) {
    setMenuRowId(undefined);

    if (!params.writable || !row.canRemove) {
      return;
    }

    if (row.needsScope) {
      setPending({ kind: "unlink", row });
      setDialog("scope");

      return;
    }

    unlink.mutate({ row });
  }

  function onChangeTask(row: ExpenseRowModel) {
    setMenuRowId(undefined);

    if (!params.writable || !row.canRemove) {
      return;
    }
    setPending({ kind: "changeTask", row });
    setDialog(row.needsScope ? "scope" : "task");
  }

  function onScopeConfirm(scope: RoutineExpenseScope) {
    if (!pending) {
      return;
    }

    if (pending.kind === "unlink") {
      unlink.mutate({ row: pending.row, scope });

      return;
    }
    setPending({ ...pending, scope });
    setDialog("task");
  }

  function onTaskConfirm(taskId: null | string) {
    if (!pending) {
      return;
    }

    change.mutate({ row: pending.row, scope: pending.scope, taskId });
  }

  function onDialogCancel() {
    setPending(undefined);
    setDialog(undefined);
  }

  function errorKey() {
    const error = unlink.error ?? change.error;

    return error ? routineErrorKey(error) : undefined;
  }

  return {
    canLink: params.writable,
    canWrite: params.writable,
    currentMonth,
    dialog,
    errorKey: errorKey(),
    hasMore: nextCursor !== null,
    isEmpty: !!page && items.length === 0,
    isLoading: first.status === "pending" && !page,
    isLoadingMore,
    // Nothing was ever linked: the 12 months read are all zero (the tab then offers the first link instead of an empty list).
    isNeverLinked:
      !!summary &&
      items.length === 0 &&
      summary.last12.byMonth.every((entry) => entry.total === 0) &&
      summary.month.total === 0,
    isSaving: unlink.isFetching || change.isFetching,
    loadError: (first.status === "error" && !page) || moreError,
    menuRowId,
    missingText: tiles?.missingText,
    month,
    monthBars: summary ? monthBars(summary, currentMonth, languageTag) : [],
    monthLabel: monthLabel(month, languageTag),
    monthMenuOpen,
    monthOptions: monthOptions(currentMonth).map((value) => ({
      label: `${monthLabel(value, languageTag)} ${value.slice(0, 4)}`,
      value,
    })),
    onChangeTask,
    onDialogCancel,
    onLoadMore,
    onMenuClose: () => setMenuRowId(undefined),
    onMenuOpen: (row: ExpenseRowModel) => setMenuRowId(row.id),
    onMonthChange,
    onMonthMenuClose: () => setMonthMenuOpen(false),
    onMonthMenuOpen: () => setMonthMenuOpen(true),
    onOpen,
    onRetry: async () => {
      await first.refetch();
    },
    onScopeConfirm,
    onTaskConfirm,
    onUnlink,
    pending,
    rows,
    taskBars: summary
      ? taskBars(summary, taskNames, t("routines.expenses.noTask"), languageTag)
      : [],
    tiles: tiles?.tiles ?? [],
  };
}

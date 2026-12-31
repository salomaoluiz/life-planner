import { useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";

import { routineKeys } from "@application/queryKeys/routineKeys";
import { useCases } from "@application/useCases";
import { formatAmount } from "@components/AmountText/formatAmount";
import { RoutineRefused } from "@domain/entities/errors";
import {
  RoutineExpenseCandidate,
  RoutineExpenseCategory,
} from "@domain/entities/routine/RoutineExpenseEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import {
  candidateKey,
  selectionTotal,
  toggle,
} from "@domain/services/routine/expenseSelection";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import { useTranslation, useTranslationLocale } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import { setRoutineFlash } from "@screens/Routine/hooks/routineFlash";
import useRoutineQuery from "@screens/Routine/hooks/useRoutineQuery";
import { localToday } from "@screens/Routine/models/dates";
import { NO_TASK, taskOptions } from "@screens/Routine/models/expenseTasks";
import {
  linkRefusalKey,
  routineErrorCode,
  routineErrorKey,
} from "@screens/Routine/models/routineErrors";

import {
  candidateRows,
  canGoBack,
  DEFAULT_DAYS,
  extendDays,
  linkBody,
  periodOf,
  refusedLines,
} from "../models/linkExpensesModel";

export type LinkExpensesVM = ReturnType<typeof useLinkExpensesViewModel>;

export const SEARCH_DEBOUNCE_MS = 350;

interface MorePages {
  categories: Record<string, RoutineExpenseCategory>;
  cursor: null | string;
  // The page key the extra pages belong to: a new search or period drops them.
  forKey: string;
  items: RoutineExpenseCandidate[];
}

export default useLinkExpensesViewModel;

// Spec 187 FR 3-5 (artboards "Web · Rotina Gastos" modal, "Celular · Gastos" sheet): "Link expenses" from the routine
// (`routines_link_expenses`, param `routineId`). The first page of candidates (with the suggestions) is a query keyed by the
// search and the period, "Load more" appends the next cursor pages, the picks are kept by `groupType:groupId` across pages
// and searches, and the confirm links every picked group whole with the optional task.
function useLinkExpensesViewModel() {
  const params = useLocalSearchParams<{ routineId?: string }>();
  const routineId = params.routineId as string;
  const { t } = useTranslation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const { closeModal } = useModalNavigation();
  const detail = useRoutineQuery(routineId).data;
  const [today] = useState(() => localToday());
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [days, setDays] = useState(DEFAULT_DAYS);
  const [selected, setSelected] = useState<
    Record<string, RoutineExpenseCandidate>
  >({});
  const [taskId, setTaskId] = useState(NO_TASK);
  const [more, setMore] = useState<MorePages | null>(null);
  const [moreError, setMoreError] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const period = periodOf(today, days);
  const pageKey = `${search}|${period.from}|${period.to}`;
  const pageKeyRef = useRef(pageKey);
  pageKeyRef.current = pageKey;
  const first = useQuery({
    cacheKey: routineKeys.expenseCandidates(
      routineId,
      search,
      period.from,
      period.to,
    ),
    enabled: !!routineId,
    fetch: async () =>
      useCases.getRoutineExpenseCandidatesUseCase.execute({
        from: period.from,
        q: search || undefined,
        routineId,
        to: period.to,
      }),
    keepPreviousData: true,
  });
  const link = useMutation({
    cacheKey: [useCases.linkRoutineExpensesUseCase.uniqueName],
    fetch: async (input: ReturnType<typeof linkBody>) =>
      useCases.linkRoutineExpensesUseCase.execute({ ...input, routineId }),
  });

  useEffect(() => {
    const timer = setTimeout(() => setSearch(query.trim()), SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [query]);

  // A new search or period drops the extra pages.
  useEffect(() => {
    setMore(null);
    setMoreError(false);
  }, [pageKey]);

  useEffect(() => {
    if (link.status !== "success" || !link.data) {
      return;
    }

    void invalidateRoutines({ finance: true });
    setRoutineFlash({
      count: link.data.linked,
      message: "routines.expenses.flash.linked",
      moved: link.data.moved,
    });
    closeModal();
  }, [link.status]);

  const page = first.data;
  const extra = more?.forKey === pageKey ? more : null;
  const categories = { ...page?.categories, ...extra?.categories };
  const suggestionKeys = new Set(
    (page?.suggestions ?? []).map((item) => candidateKey(item)),
  );
  const suggestions = page?.suggestions ?? [];
  const items = [...(page?.items ?? []), ...(extra?.items ?? [])].filter(
    (item) => !suggestionKeys.has(candidateKey(item)),
  );
  const nextCursor = extra ? extra.cursor : (page?.nextCursor ?? null);
  const labels = {
    installments: (count: number) =>
      t("routines.linkExpenses.candidate.installments", { count }),
    linkedTo: (routine: string) =>
      t("routines.linkExpenses.candidate.linkedTo", { routine }),
    personal: (payer: string) =>
      t("routines.linkExpenses.candidate.personal", { payer }),
    projected: t("routines.linkExpenses.candidate.projected"),
    series: t("routines.linkExpenses.candidate.series"),
    split: t("routines.linkExpenses.candidate.split"),
  };
  const total = selectionTotal(Object.values(selected));
  const name = detail?.item.name ?? "";
  const isFamily = detail?.item.owner.type === OwnerType.FAMILY;

  async function onLoadMore() {
    if (!nextCursor || isLoadingMore) {
      return;
    }
    const requested = pageKey;
    setIsLoadingMore(true);
    setMoreError(false);

    try {
      const next = await useCases.getRoutineExpenseCandidatesUseCase.execute({
        cursor: nextCursor,
        from: period.from,
        q: search || undefined,
        routineId,
        to: period.to,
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
        };
      });
    } catch {
      setMoreError(true);
    } finally {
      setIsLoadingMore(false);
    }
  }

  function onToggle(key: string) {
    const found = [...suggestions, ...items].find(
      (item) => candidateKey(item) === key,
    );

    setSelected((current) => {
      const keys = toggle(Object.keys(current), key);

      return Object.fromEntries(
        keys.flatMap((picked) => {
          const candidate = picked === key ? found : current[picked];

          return candidate ? [[picked, candidate] as const] : [];
        }),
      );
    });
  }

  function errorKey() {
    if (!link.error) {
      return undefined;
    }

    return routineErrorKey(link.error);
  }

  function refused() {
    if (
      link.error instanceof RoutineRefused &&
      routineErrorCode(link.error) === "ROUTINE_LINK_NOT_ALLOWED"
    ) {
      return refusedLines(link.error.items ?? [], selected).map((line) => ({
        ...line,
        reasonKey: linkRefusalKey(line.reason),
      }));
    }

    return [];
  }

  return {
    canExtend: canGoBack(days),
    confirmLabel: t(pluralKey("routines.linkExpenses.confirm", total.count), {
      count: total.count,
    }),
    countText: t(
      pluralKey("routines.linkExpenses.selectedCount", total.count),
      {
        count: total.count,
      },
    ),
    days,
    errorKey: errorKey(),
    hasMore: nextCursor !== null,
    isFamily,
    isLoading: first.status === "pending" || !routineId,
    isLoadingMore,
    isSaving: link.isFetching,
    items: candidateRows(items, selected, categories, labels, languageTag),
    loadError: first.status === "error" || moreError,
    onCancel: closeModal,
    onExtend: () => setDays(extendDays(days)),
    onLoadMore,
    onQueryChange: setQuery,
    onSubmit: () => {
      if (total.count === 0) {
        return;
      }

      link.mutate(linkBody(selected, taskId));
    },
    onTaskChange: setTaskId,
    onToggle,
    query,
    refused: refused(),
    selectedCount: total.count,
    sheetTitle: t("routines.linkExpenses.title"),
    subtitle: t(
      isFamily
        ? "routines.linkExpenses.subtitleFamily"
        : "routines.linkExpenses.subtitlePersonal",
      { days },
    ),
    suggestions: candidateRows(
      suggestions,
      selected,
      categories,
      labels,
      languageTag,
    ),
    taskId,
    taskOptions: taskOptions(
      detail?.tasks ?? [],
      t("routines.linkExpenses.taskNone"),
    ),
    title: name
      ? t("routines.linkExpenses.titleNamed", { routine: name })
      : t("routines.linkExpenses.title"),
    total: formatAmount(total.cents, languageTag, "BRL"),
    totalForeign: total.foreignCount > 0,
  };
}

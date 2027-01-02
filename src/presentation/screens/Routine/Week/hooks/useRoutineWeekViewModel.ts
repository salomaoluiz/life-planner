import { useIsFocused } from "@react-navigation/native";
import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { useUser } from "@application/providers/user";
import { routineKeys } from "@application/queryKeys/routineKeys";
import { useCases } from "@application/useCases";
import { RoutineWeekItem } from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import {
  dayDotTone,
  groupRoutineWeek,
} from "@domain/services/routine/groupRoutineWeek";
import { mondayOf } from "@domain/services/routine/routineSchedule";
import { WeekAction } from "@domain/services/routine/routineWeekActions";
import {
  canShiftWeek,
  shiftWeek,
} from "@domain/services/routine/routineWeekNavigation";
import { refetchStaleFetcherData } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import { ALL_OWNERS } from "@screens/Financial/models/ownerOptions";
import usePrefetchAdjacentMonths from "@screens/Financial/Transactions/hooks/usePrefetchAdjacentMonths";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import useGoalEntryMutations from "@screens/Routine/hooks/useGoalEntryMutations";
import useMinuteClock from "@screens/Routine/hooks/useMinuteClock";
import useOccurrenceMutations from "@screens/Routine/hooks/useOccurrenceMutations";
import useRequestMutations from "@screens/Routine/hooks/useRequestMutations";
import useRoutineWeek from "@screens/Routine/hooks/useRoutineWeek";
import { formatShortDay } from "@screens/Routine/models/OccurrenceUIModel";
import routineTestIds from "@screens/Routine/testIds";

import {
  itemKey,
  sinceOf,
  toDaySections,
  toDetailUI,
  toRowUI,
  WeekChipUI,
  WeekUIContext,
} from "../models/RoutineWeekUIModel";
import { weekLabel } from "../models/weekLabel";
import useWeekUiState from "./useWeekUiState";

export type RoutineWeekVM = ReturnType<typeof useRoutineWeekViewModel>;

export interface WeekFilterOption {
  label: string;
  testID: string;
  value: string;
}

export interface WeekOwnerChip {
  id: string;
  label: string;
  testID: string;
  value: string;
}

export interface WeekPill {
  accessibilityLabel: string;
  date: string;
  dot: "danger" | "neutral" | "none" | "success";
  number: string;
  selected: boolean;
  testID: string;
  weekday: string;
}

const ids = routineTestIds.week;

// Spec 178: the Week screen. One read per week (the viewer's current one by default, 26 back and 26 ahead); the grid,
// the totals, the filters and the detail are views over it, and every write is the shared Today one.
function useRoutineWeekViewModel() {
  const isFocused = useIsFocused();
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const { openModal } = useModalNavigation();
  const meId = useUser().data?.profile?.id ?? "";
  const owners = useOwners().data;
  const ui = useWeekUiState(isFocused);
  const [weekParam, setWeekParam] = useState<string>();
  const [ownerFilter, setOwnerFilter] = useState(ALL_OWNERS);
  const [pickedDay, setPickedDay] = useState<string>();
  const [scrollNonce, setScrollNonce] = useState(0);
  const ownerId = ownerFilter === ALL_OWNERS ? undefined : ownerFilter;
  const query = useRoutineWeek({ ownerId, week: weekParam });
  const data = query.data;
  const clock = useMinuteClock(data?.timeZone);
  const today = data?.today ?? clock.today;
  const currentMonday = mondayOf(today);
  const week = data?.week ?? weekParam ?? currentMonday;
  const isCurrent = week === currentMonday;
  const mutations = useOccurrenceMutations({ clock, meId });
  const goalMutations = useGoalEntryMutations({
    notify: mutations.notify,
    today,
  });
  const requestMutations = useRequestMutations(mutations.notify);
  const canPrev = canShiftWeek(week, today, -1);
  const canNext = canShiftWeek(week, today, 1);

  // Refetch what went stale while another screen (a modal, the routine detail) was in front.
  useEffect(() => {
    if (isFocused) {
      refetchStaleFetcherData([routineKeys.all()]);
    }
  }, [isFocused]);

  function paramOf(monday: string): string | undefined {
    return monday === currentMonday ? undefined : monday;
  }

  // The weeks next to the one on screen are warmed after it settled (the arrows then answer from the cache).
  usePrefetchAdjacentMonths({
    cacheKey: (monday) => routineKeys.week(paramOf(monday), ownerId),
    enabled: !!data && isFocused,
    fetch: async (monday) =>
      useCases.getRoutineWeekUseCase.execute({
        ownerId,
        week: paramOf(monday),
      }),
    monthKeys: [
      ...(canPrev ? [shiftWeek(week, -1)] : []),
      ...(canNext ? [shiftWeek(week, 1)] : []),
    ],
  });

  const ctx: undefined | WeekUIContext = useMemo(
    () => (data ? { clock, languageTag, meId, t, week: data } : undefined),
    [data, clock, languageTag, meId, t],
  );
  const routineIds = useMemo(
    () => ui.routineIds.filter((id) => data?.routines[id] !== undefined),
    [ui.routineIds, data],
  );
  const grid = useMemo(
    () =>
      data
        ? groupRoutineWeek({
            clock,
            filterRoutineIds: routineIds,
            ownerId,
            week: data,
          })
        : undefined,
    [data, clock, routineIds, ownerId],
  );
  const rows = useMemo(
    () => (grid && ctx ? grid.rows.map((row) => toRowUI(row, ctx)) : []),
    [grid, ctx],
  );

  const selectedItem = data?.items.find(
    (item) => itemKey(item) === ui.selectedKey,
  );
  const { selectedKey, setSelectedKey } = ui;

  // An occurrence that left the week (undo of a "times per week" mark, another filter) closes the detail.
  useEffect(() => {
    if (data && selectedKey && !selectedItem) {
      setSelectedKey(undefined);
    }
  }, [data, selectedKey, selectedItem, setSelectedKey]);

  const detail =
    selectedItem && ctx && grid && isVisible(selectedItem)
      ? toDetailUI(selectedItem, ctx)
      : undefined;

  function isVisible(item: RoutineWeekItem): boolean {
    return grid
      ? grid.rows.some((row) =>
          Object.values(row.cells).some((cell) =>
            cell.some((candidate) => itemKey(candidate) === itemKey(item)),
          ),
        )
      : false;
  }

  const readable = owners ?? [];
  const personal = readable.find((owner) => owner.type === OwnerType.USER);
  const families = readable
    .filter((owner) => owner.type === OwnerType.FAMILY)
    .sort(
      (a, b) =>
        Number(a.archived) - Number(b.archived) || a.name.localeCompare(b.name),
    );
  const chips: WeekOwnerChip[] =
    readable.length > 1
      ? [
          {
            id: "all",
            label: t("routines.today.chipAll"),
            testID: ids.ownerAll,
            value: ALL_OWNERS,
          },
          ...families.map((family) => ({
            id: family.id,
            label: family.name,
            testID: ids.owner(family.id),
            value: family.id,
          })),
          ...(personal
            ? [
                {
                  id: "personal",
                  label: t("routines.today.chipPersonal"),
                  testID: ids.owner(personal.id),
                  value: personal.id,
                },
              ]
            : []),
        ]
      : [];

  const filterOptions: WeekFilterOption[] = Object.entries(data?.routines ?? {})
    .map(([id, ref]) => ({
      label: ref.name,
      testID: ids.filterOption(id),
      value: id,
    }))
    .sort((a, b) => a.label.localeCompare(b.label));
  const filterLabel =
    routineIds.length === 0
      ? t("routines.week.filter.routinesAll")
      : t("routines.week.filter.routinesSome", { count: routineIds.length });

  const days = grid?.days ?? [];
  const selectedDay =
    pickedDay && week && days.some((day) => day.date === pickedDay)
      ? pickedDay
      : (days.find((day) => day.isToday)?.date ?? days[0]?.date);
  function weekdayKey(index: number) {
    return `routines.weekday.short.${index + 1}` as TranslationKeys;
  }
  const pills: WeekPill[] = days.map((day, index) => ({
    accessibilityLabel: day.isToday
      ? t("routines.week.dayToday", { day: formatShortDay(day.date, t) })
      : formatShortDay(day.date, t),
    date: day.date,
    dot: dayDotTone(day),
    number: String(Number(day.date.slice(8))),
    selected: day.date === selectedDay,
    testID: ids.day(day.date),
    weekday: t(weekdayKey(index)),
  }));
  const selectedIndex = days.findIndex((day) => day.date === selectedDay);
  const hintDays = days
    .slice(0, Math.max(selectedIndex, 0))
    .map((day) => formatShortDay(day.date, t));
  const since = sinceOf(today);

  function goTo(monday: string) {
    setWeekParam(paramOf(monday));
    setPickedDay(undefined);
    setSelectedKey(undefined);
  }

  // Menu entries open a modal route: the menu has closed first, so the push waits one tick.
  function openLater(open: () => void) {
    setTimeout(open, 0);
  }

  function onAction(name: WeekAction, item: RoutineWeekItem) {
    const params = {
      date: item.dueDate,
      dueDate: item.dueDate,
      ownerId: data?.routines[item.routineId]?.owner.id,
      routineId: item.routineId,
      taskId: item.taskId,
    };
    const handlers: Record<WeekAction, () => void> = {
      cancel: () => {
        const id = item.request?.id;

        if (id) {
          void requestMutations.cancel(id);
        }
      },
      change: () =>
        openLater(() =>
          openModal("routines_change_owner", {
            dueDate: item.dueDate,
            taskId: item.taskId,
          }),
        ),
      // Spec 190 FR 16: the conversation of the occurrence.
      comments: () => openLater(() => openModal("routines_comments", params)),
      done: () => void mutations.markDone(item),
      doNow: () => void mutations.markDone(item),
      // Spec 191 FR 18: "+step" logs the step of the task, "Other value" opens the entries modal, "Undo" removes the last entry.
      goalAdd: () => {
        if (item.goal) {
          void goalMutations.add({
            amount: item.goal.step,
            dueDate: item.dueDate,
            taskId: item.taskId,
          });
        }
      },
      goalOther: () =>
        openLater(() =>
          openModal("routines_goal_entries", {
            ...params,
            routineName: data?.routines[item.routineId]?.name ?? "",
            step: String(item.goal?.step ?? 1),
            taskName: item.task.name,
          }),
        ),
      goalUndo: () => void goalMutations.undoLast(item.taskId, item.dueDate),
      // Spec 182 FR 2: the menu has closed first, so the push waits one tick.
      history: () =>
        openLater(() =>
          router.push(`/routines/tasks/${item.taskId}/history` as never),
        ),
      markBy: () => openLater(() => openModal("routines_mark_by", params)),
      // Spec 185 FR 22: "Mark done with a note" opens the Mark done dialog.
      markNote: () => openLater(() => openModal("routines_mark_done", params)),
      open: () =>
        openLater(() =>
          openModal("routines_task_form", {
            id: item.taskId,
            routineId: item.routineId,
          }),
        ),
      pass: () =>
        openLater(() =>
          openModal("routines_swap_request", {
            dueDate: item.dueDate,
            kind: "PASS",
            taskId: item.taskId,
          }),
        ),
      skip: () => openLater(() => openModal("routines_skip", params)),
      swap: () =>
        openLater(() =>
          openModal("routines_swap_request", {
            dueDate: item.dueDate,
            kind: "SWAP",
            taskId: item.taskId,
          }),
        ),
      undo: () => void mutations.undo(item),
    };

    handlers[name]();
  }

  const noFilter = routineIds.length === 0;

  return {
    banner:
      !!data && week < since
        ? t("routines.week.outOfWindow.week", {
            date: formatShortDay(since, t),
          })
        : undefined,
    canNext,
    canPrev,
    chips,
    daySections: grid && ctx ? toDaySections(grid.days, rows, ctx) : [],
    detail,
    errorKey:
      query.error && !data ? ("routines.week.errorLoad" as const) : undefined,
    expanded: ui.expanded,
    filter: {
      label: filterLabel,
      onApply: () => ui.setFilterOpen(false),
      onChange: ui.setRoutineIds,
      onClear: () => ui.setRoutineIds([]),
      onClose: () => ui.setFilterOpen(false),
      onOpen: () => ui.setFilterOpen(true),
      open: ui.filterOpen,
      options: filterOptions,
      selected: routineIds,
    },
    grid,
    hintDays,
    isCurrent,
    isEmpty: !!grid && !grid.hasItems && noFilter,
    isFilteredEmpty: !!grid && !grid.hasItems && !noFilter,
    isLoading: query.isFetching && !data,
    label: weekLabel(week, today, languageTag, t),
    meId,
    mutations,
    onAction,
    onClearFilter: () => ui.setRoutineIds([]),
    onCloseDetail: () => setSelectedKey(undefined),
    // Spec 190 FR 13: the counter of a chip opens the conversation directly.
    onCommentsChip: (chip: WeekChipUI) => onAction("comments", chip.item),
    onCurrent: () => goTo(currentMonday),
    onEmptyLink: () => router.push("/routines" as never),
    onNext: () => goTo(shiftWeek(week, 1)),
    onOwnerChange: (value: string) => {
      setOwnerFilter(value);
      setSelectedKey(undefined);
    },
    onPrev: () => goTo(shiftWeek(week, -1)),
    onRetry: async () => query.refetch(),
    onSelectChip: (chip: WeekChipUI) => setSelectedKey(chip.key),
    onSelectDay: (date: string) => {
      setPickedDay(date);
      setScrollNonce((value) => value + 1);
    },
    onToggleCell: ui.toggleExpanded,
    ownerFilter,
    pills,
    rows,
    scrollNonce,
    selectedDay,
    selectedItem,
    selectedKey,
    showScrollHint: selectedIndex > 0,
    today,
    week,
  };
}

export default useRoutineWeekViewModel;

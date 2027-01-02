import { useIsFocused } from "@react-navigation/native";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo, ScrollView } from "react-native";

import { useUser } from "@application/providers/user";
import { routineKeys } from "@application/queryKeys/routineKeys";
import { useCases } from "@application/useCases";
import {
  RoutineDay,
  RoutineOccurrence,
  RoutinesPage,
  RoutineSwapRequest,
} from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import {
  groupRoutineDay,
  ME_KEY,
} from "@domain/services/routine/groupRoutineDay";
import { isExpired } from "@domain/services/routine/routineSwapExpiry";
import { refetchStaleFetcherData, useQuery } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import { ALL_OWNERS } from "@screens/Financial/models/ownerOptions";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import { buildModalPath } from "@screens/Navigation/models/modalPath";
import useGoalEntryMutations from "@screens/Routine/hooks/useGoalEntryMutations";
import useMembersByUser from "@screens/Routine/hooks/useMembersByUser";
import useMinuteClock from "@screens/Routine/hooks/useMinuteClock";
import useOccurrenceMutations from "@screens/Routine/hooks/useOccurrenceMutations";
import useRequestMutations from "@screens/Routine/hooks/useRequestMutations";
import useRoutineDay from "@screens/Routine/hooks/useRoutineDay";
import useSwapRequests from "@screens/Routine/hooks/useSwapRequests";
import { addDays, localToday } from "@screens/Routine/models/dates";
import {
  formatShortDay,
  OccurrenceUI,
  toOccurrenceUIModel,
} from "@screens/Routine/models/OccurrenceUIModel";
import {
  acceptedMessage,
  refusedMessage,
  RequestCardUI,
  toRequestCardUI,
} from "@screens/Routine/models/requestUIModel";
import { routineTimeLabel } from "@screens/Routine/models/routineSummary";
import routineTestIds from "@screens/Routine/testIds";

import { NextDayItem } from "../components/NextDaysCard";
import useTodayUiState from "./useTodayUiState";

export interface FocusTarget {
  dueDate: string;
  taskId: string;
}

export default useTodayViewModel;

export interface OwnerChip {
  id: string;
  label: string;
  testID: string;
  value: string;
}

// Spec 185 FR 5: a room card of "By room": the tile, the name, "1 of 3" and the rows (the done ones after the open ones).
export interface RoomGroupUI {
  count: string;
  dot: null | string;
  key: string;
  name: string;
  rows: OccurrenceUI[];
}

export interface SectionUI {
  key: string;
  rows: OccurrenceUI[];
  title: string;
  tone: "expense" | "secondary";
}

export type TodayVM = ReturnType<typeof useTodayViewModel>;

const WINDOW_DAYS = 7;
const FOCUS_MS = 2000;
const FOCUS_OFFSET = 80;
const PERIOD_TITLES: Record<string, TranslationKeys> = {
  AFTERNOON: "routines.today.afternoon",
  ANY: "routines.today.anyTime",
  EVENING: "routines.today.evening",
  MORNING: "routines.today.morning",
};

function dateLabel(day: string, languageTag: string): string {
  const [year, month, date] = day.split("-").map(Number);

  return new Intl.DateTimeFormat(languageTag, {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
    weekday: "short",
  })
    .format(new Date(Date.UTC(year, month - 1, date)))
    .replace(/\./g, "");
}

// Spec 174 FR 7-9: the day read reaches 7 days back and 7 ahead of today.
function isOutsideDayRange(date: string, today: string): boolean {
  return (
    date < addDays(today, -WINDOW_DAYS) || date > addDays(today, WINDOW_DAYS)
  );
}

// Spec 174 FR 7-9, 18-26, 30-31: the Today screen. The day comes from one read (today by default, 7 back, 7 ahead);
// the grouping, "Only mine" and the owner chips are views over it; marks are optimistic.
function useTodayViewModel() {
  const isFocused = useIsFocused();
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const { openModal } = useModalNavigation();
  const profile = useUser().data?.profile;
  const meId = profile?.id ?? "";
  const owners = useOwners().data;
  const ui = useTodayUiState(meId);
  const [date, setDate] = useState<string>();
  const [ownerFilter, setOwnerFilter] = useState(ALL_OWNERS);
  const [doneOpen, setDoneOpen] = useState<boolean>();
  const [nextOpen, setNextOpen] = useState(false);
  // Spec 177: a notice opens `/routines/today?date=<dueDate>&request=<id>`: the day is selected, then the params go.
  const params = useLocalSearchParams<{
    comments?: string;
    date?: string;
    request?: string;
    task?: string;
  }>();
  // Spec 180 FR 19: a reminder opens `?date=<dueDate>&task=<taskId>`: the day is selected, the task row is scrolled into
  // view and highlighted for 2 seconds.
  const [focus, setFocus] = useState<FocusTarget | null>(null);
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    if (params.date && /^\d{4}-\d{2}-\d{2}$/.test(params.date)) {
      const dueDate = params.date;
      const taskId = params.task;
      // Spec 190 FR 19: a comment push opens `?date=&task=&comments=1`: the conversation opens once, and a date the day read
      // does not reach opens the task history at that day instead of Today.
      const comments = params.comments === "1" && !!taskId;
      const outside = comments && isOutsideDayRange(dueDate, localToday());

      if (!outside) {
        setDate(dueDate);
      }
      if (taskId && !outside) {
        setFocus({ dueDate, taskId });
      }
      router.setParams({
        comments: undefined,
        date: undefined,
        request: undefined,
        task: undefined,
      });

      if (comments && taskId) {
        const history = `/routines/tasks/${taskId}/history`;

        setTimeout(() => {
          if (outside) {
            router.push(history as never);
            setTimeout(
              () =>
                router.push({
                  params: { dueDate, taskId },
                  pathname: buildModalPath(history, "routines_comments"),
                } as never),
              0,
            );

            return;
          }

          openModal("routines_comments", { date: dueDate, dueDate, taskId });
        }, 0);
      }
    }
  }, [params.date]);

  useEffect(() => {
    if (!focus) {
      return;
    }

    const timer = setTimeout(() => setFocus(null), FOCUS_MS);

    return () => clearTimeout(timer);
  }, [focus]);
  const query = useRoutineDay({ date });
  const day = query.data;
  const clock = useMinuteClock(day?.timeZone);
  const mutations = useOccurrenceMutations({ clock, meId });
  const requestMutations = useRequestMutations(mutations.notify);
  const swapRequests = useSwapRequests();
  const today = day?.today ?? clock.today;
  const goalMutations = useGoalEntryMutations({
    notify: mutations.notify,
    today,
  });
  const current = day?.date ?? date ?? today;
  const isToday = current === today;
  const isFuture = current > today;

  // "No routines at all" is only worth a read when the day came back empty.
  const dayIsEmpty =
    !!day &&
    day.items.length + day.previous.length + day.upcoming.length === 0 &&
    day.weekGoals.length === 0;
  const routinesQuery = useQuery<RoutinesPage>({
    cacheKey: routineKeys.list(ALL_OWNERS, false),
    enabled: dayIsEmpty,
    fetch: async () => useCases.getRoutinesUseCase.execute({ archived: false }),
  });

  // Refetch what went stale while another screen (the routine detail, a modal) was in front.
  useEffect(() => {
    if (isFocused) {
      refetchStaleFetcherData([routineKeys.all()]);
    }
  }, [isFocused]);

  const familyIds = useMemo(
    () =>
      Object.values(day?.routines ?? {})
        .filter((ref) => ref.owner.type === OwnerType.FAMILY)
        .map((ref) => ref.owner.id),
    [day],
  );
  const membersById = useMembersByUser(familyIds);
  const members = useMemo(
    () =>
      [...membersById.entries()]
        .map(([id, member]) => ({ id, name: member.name }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    [membersById],
  );
  const ownerId = ownerFilter === ALL_OWNERS ? undefined : ownerFilter;
  const grouped = useMemo(
    () =>
      day
        ? groupRoutineDay({
            clock,
            day,
            group: ui.group,
            meId,
            members,
            onlyMine: ui.onlyMine,
            ownerId,
          })
        : undefined,
    [clock, day, ui.group, ui.onlyMine, meId, members, ownerId],
  );

  function rowOf(
    occurrence: RoutineOccurrence,
    sectionKey?: string,
  ): OccurrenceUI {
    return toOccurrenceUIModel({
      clock,
      day: day as RoutineDay,
      keyPrefix: sectionKey ? `${sectionKey}:` : undefined,
      languageTag,
      meId,
      members: membersById,
      occurrence,
      sectionKey,
      t,
      timeZone: day?.timeZone,
    });
  }

  // Spec 177 FR 20: the incoming requests ordered by expiry (the API order), minus the expired ones and the ones that
  // already turned into a result card.
  const now = new Date();
  function requestInput(request: RoutineSwapRequest) {
    return { languageTag, now, request, t, timeZone: day?.timeZone, today };
  }
  const requestCards: RequestCardUI[] = (swapRequests.data?.incoming ?? [])
    .filter(
      (request) =>
        !isExpired(request.expiresAt, now) &&
        requestMutations.results[request.id] === undefined,
    )
    .map((request) => toRequestCardUI(requestInput(request)));
  const requestResults = Object.entries(requestMutations.results).map(
    ([id, result]) => ({
      id,
      message:
        result.kind === "accepted"
          ? acceptedMessage(requestInput(result.request))
          : refusedMessage(requestInput(result.request)),
      result,
    }),
  );

  function sectionTitle(key: string, count: number): string {
    if (ui.group === "PERIOD") {
      return t(PERIOD_TITLES[key]);
    }

    if (key === "ANY_MEMBER") {
      return t("routines.today.section", {
        count,
        name: t("routines.today.anyMember"),
      });
    }

    const name =
      key === ME_KEY
        ? t("routines.today.you")
        : (membersById.get(key)?.name ?? t("routines.formerMember"));

    return t("routines.today.section", { count, name });
  }

  const sections: SectionUI[] = (grouped?.sections ?? []).map((section) => ({
    key: section.key,
    rows: section.occurrences.map((occurrence) =>
      rowOf(occurrence, ui.group === "PERSON" ? section.key : undefined),
    ),
    title: sectionTitle(section.key, section.occurrences.length),
    tone: "secondary",
  }));
  const previous = (grouped?.previous ?? []).map((item) => rowOf(item));
  // By room the marked rows live in their room card; the separate "Done and skipped" section is for the other groupings.
  const allDone = (grouped?.done ?? []).map((item) => rowOf(item));
  const done = ui.group === "ROOM" ? [] : allDone;
  const roomGroups: RoomGroupUI[] = (grouped?.roomGroups ?? []).map(
    (group) => ({
      count: t("routines.today.groupRoomCount", {
        done: group.done,
        total: group.total,
      }),
      dot: group.room?.color ?? null,
      key: group.key,
      name: group.room?.name ?? t("routines.today.noRoom"),
      rows: group.items.map((item) => rowOf(item)),
    }),
  );
  const weekGoals = (grouped?.weekGoals ?? []).map((item) => ({
    ...rowOf(item),
    meta: t("routines.today.weekGoalMeta", {
      done: item.week?.done ?? 0,
      target: item.week?.target ?? 0,
    }),
  }));
  const next: NextDayItem[] = (grouped?.next ?? []).map((item) => {
    const row = rowOf(item);

    return {
      dueDate: item.dueDate,
      label: `${formatShortDay(item.dueDate, t)} · ${routineTimeLabel(item.task.time, t)}`,
      name: item.task.name,
      readOnly: row.readOnly,
      routineColor: row.routineColor,
      routineIcon: row.routineIcon,
      taskId: item.taskId,
    };
  });
  const nextOccurrences = new Map(
    (grouped?.next ?? []).map((item) => [
      `${item.taskId}|${item.dueDate}`,
      item,
    ]),
  );
  const hasOpen =
    previous.length > 0 ||
    sections.length > 0 ||
    roomGroups.some((group) => group.rows.some((row) => !row.marked));
  const hasAnything =
    hasOpen ||
    allDone.length > 0 ||
    roomGroups.length > 0 ||
    weekGoals.length > 0;
  const noRoutines = dayIsEmpty && routinesQuery.data?.counts.active === 0;

  const readable = owners ?? [];
  const personal = readable.find((owner) => owner.type === OwnerType.USER);
  const families = readable
    .filter((owner) => owner.type === OwnerType.FAMILY)
    .sort(
      (a, b) =>
        Number(a.archived) - Number(b.archived) || a.name.localeCompare(b.name),
    );
  const chips: OwnerChip[] =
    readable.length > 1
      ? [
          {
            id: "all",
            label: t("routines.today.chipAll"),
            testID: routineTestIds.today.chipAll,
            value: ALL_OWNERS,
          },
          ...(personal
            ? [
                {
                  id: "personal",
                  label: t("routines.today.chipPersonal"),
                  testID: routineTestIds.today.chipPersonal,
                  value: personal.id,
                },
              ]
            : []),
          ...families.map((family) => ({
            id: family.id,
            label: family.name,
            testID: routineTestIds.today.chipOwner(family.id),
            value: family.id,
          })),
        ]
      : [];

  function goTo(day: string) {
    setDate(day === today ? undefined : day);
  }

  // Menu entries open a modal route: the menu has closed first, so the push waits one tick (a push right after a
  // close is swallowed).
  function openLater(open: () => void) {
    setTimeout(open, 0);
  }

  function paramsOf(model: OccurrenceUI) {
    return {
      date: current,
      dueDate: model.dueDate,
      ownerId: day?.routines[model.occurrence.routineId]?.owner.id,
      routineId: model.occurrence.routineId,
      taskId: model.taskId,
    };
  }

  const previousTotal = day?.previousTotal ?? 0;

  return {
    allDone: isToday && allDone.length > 0 && !hasOpen,
    backToToday: () => goTo(today),
    banner: isFuture,
    canGoNext: current < addDays(today, WINDOW_DAYS),
    canGoPrev: current > addDays(today, -WINDOW_DAYS),
    chips,
    dateLabel: dateLabel(current, languageTag),
    done,
    doneOpen,
    doneTitle: t("routines.today.doneSection", { count: done.length }),
    errorKey:
      query.error && !day ? ("routines.today.errorLoad" as const) : undefined,
    focus,
    group: ui.group,
    isEmpty: !!day && !hasAnything,
    isLoading: query.isFetching && !day,
    isToday,
    meId,
    mutations,
    next,
    nextOpen,
    nextTitle: t("routines.today.next", { count: next.length }),
    noRoutines,
    onAcceptRequest: (card: RequestCardUI) =>
      void requestMutations.accept(card.request),
    onBackRequest: (id: string) => void requestMutations.back(id),
    onCancelRequest: (model: OccurrenceUI) => {
      const id = model.occurrence.request?.id;

      if (id) {
        void requestMutations.cancel(id);
      }
    },
    onChangeOwner: (model: OccurrenceUI) =>
      openLater(() =>
        openModal("routines_change_owner", {
          dueDate: model.dueDate,
          taskId: model.taskId,
        }),
      ),
    onCheck: (model: OccurrenceUI) => {
      if (model.readOnly) {
        return;
      }

      void (model.marked
        ? mutations.undo(model.occurrence)
        : mutations.markDone(model.occurrence));
    },
    // Spec 190 FR 16: the badge and the "Comments" item open the conversation of the occurrence.
    onComments: (model: OccurrenceUI) =>
      openLater(() => openModal("routines_comments", paramsOf(model))),
    onDoNow: (item: NextDayItem) => {
      const occurrence = nextOccurrences.get(`${item.taskId}|${item.dueDate}`);

      if (occurrence) {
        void mutations.markDone(occurrence);
      }
    },
    // Spec 191 FR 7, 16: "+step" logs the step of the task, "Undo" removes the last entry of the day and "Other value" opens
    // the entries modal (the menu has closed first).
    onGoalAdd: (model: OccurrenceUI) => {
      const goal = model.occurrence.goal;

      if (goal) {
        void goalMutations.add({
          amount: goal.step,
          dueDate: model.dueDate,
          taskId: model.taskId,
        });
      }
    },
    onGoalOther: (model: OccurrenceUI) =>
      openLater(() =>
        openModal("routines_goal_entries", {
          ...paramsOf(model),
          routineName: day?.routines[model.occurrence.routineId]?.name ?? "",
          step: String(model.occurrence.goal?.step ?? 1),
          taskName: model.name,
        }),
      ),
    onGoalUndo: (model: OccurrenceUI) => {
      void goalMutations.undoLast(model.taskId, model.dueDate);
    },
    onGroupChange: (value: string) =>
      ui.setGroup(value === "PERSON" || value === "ROOM" ? value : "PERIOD"),
    onlyMine: ui.onlyMine,
    onMarkBy: (model: OccurrenceUI) =>
      openLater(() => openModal("routines_mark_by", paramsOf(model))),
    // Spec 185 FR 22: "Mark done with a note" opens the Mark done dialog for this occurrence.
    onMarkNote: (model: OccurrenceUI) =>
      openLater(() => openModal("routines_mark_done", paramsOf(model))),
    onNewRoutine: () => router.push("/routines" as never),
    onNext: () => goTo(addDays(current, 1)),
    onOnlyMineChange: () => ui.setOnlyMine(!ui.onlyMine),
    onOpenTask: (model: OccurrenceUI) =>
      openLater(() =>
        openModal("routines_task_form", {
          id: model.taskId,
          routineId: model.occurrence.routineId,
        }),
      ),
    onOwnerChange: setOwnerFilter,
    onPass: (model: OccurrenceUI) =>
      openLater(() =>
        openModal("routines_swap_request", {
          dueDate: model.dueDate,
          kind: "PASS",
          taskId: model.taskId,
        }),
      ),
    onPrev: () => goTo(addDays(current, -1)),
    onRefuseRequest: (card: RequestCardUI) =>
      void requestMutations.refuse(card.request),
    onRetry: async () => query.refetch(),
    // Scrolls the screen so the notified row shows under the header; no animation under reduced motion.
    onReveal: (y: number) => {
      void AccessibilityInfo.isReduceMotionEnabled().then((reduce) =>
        scrollRef.current?.scrollTo({
          animated: !reduce,
          y: Math.max(0, y - FOCUS_OFFSET),
        }),
      );
    },
    onSeeAllOverdue: () => router.push("/routines/overdue" as never),
    onSkip: (model: OccurrenceUI) =>
      openLater(() => openModal("routines_skip", paramsOf(model))),
    onSwap: (model: OccurrenceUI) =>
      openLater(() =>
        openModal("routines_swap_request", {
          dueDate: model.dueDate,
          kind: "SWAP",
          taskId: model.taskId,
        }),
      ),
    onToggleDone: (open: boolean) => setDoneOpen(!open),
    onToggleNext: () => setNextOpen(!nextOpen),
    onUndo: (model: OccurrenceUI) => {
      void mutations.undo(model.occurrence);
    },
    onUndoRequest: (id: string) => void requestMutations.undo(id),
    // Spec 182 FR 2: the menu has closed first, so the push waits one tick (a screen, not a modal).
    onViewHistory: (model: OccurrenceUI) =>
      openLater(() =>
        router.push(`/routines/tasks/${model.taskId}/history` as never),
      ),
    ownerFilter,
    previous,
    // Spec 179 FR 16: the title says "From previous days"; the pill counts the viewer's own overdue and the link says
    // how many there are in all (only on today).
    previousBadge: {
      count: day?.summary.myOverdue ?? 0,
      label: t("routines.today.previousBadge", {
        count: day?.summary.myOverdue ?? 0,
      }),
    },
    previousSeeAll:
      isToday && previousTotal > 0
        ? t("routines.today.previousSeeAll", { count: previousTotal })
        : null,
    previousTitle: t("routines.today.previousTitle"),
    progress: grouped?.progress ?? { done: 0, skipped: 0, total: 0 },
    requestBusyId: requestMutations.busy,
    requestCards,
    requestResults,
    roomGroups,
    scrollRef,
    sections,
    today,
    weekGoals,
    weekGoalTitle: `✓ ${t("routines.today.weekGoal")}`,
  };
}

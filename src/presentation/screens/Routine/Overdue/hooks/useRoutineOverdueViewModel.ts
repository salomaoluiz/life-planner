import { useIsFocused } from "@react-navigation/native";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { useUser } from "@application/providers/user";
import { routineKeys } from "@application/queryKeys/routineKeys";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import {
  groupRoutineOverdue,
  OVERDUE_ALL,
} from "@domain/services/routine/groupRoutineOverdue";
import { refetchStaleFetcherData } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import { ALL_OWNERS } from "@screens/Financial/models/ownerOptions";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import useMinuteClock from "@screens/Routine/hooks/useMinuteClock";
import useOccurrenceMutations from "@screens/Routine/hooks/useOccurrenceMutations";
import useRoutineOverdue from "@screens/Routine/hooks/useRoutineOverdue";
import { OccurrenceUI } from "@screens/Routine/models/OccurrenceUIModel";
import routineTestIds from "@screens/Routine/testIds";

import {
  OverdueAlertUI,
  OverdueContext,
  OverdueMissedItemUI,
  OverdueRowUI,
  toAlertUI,
  toGroupUI,
  toMissedUI,
  toOverdueRowUI,
} from "../models/RoutineOverdueUIModel";
import useOverdueUiState from "./useOverdueUiState";

export interface OverdueChipUI {
  label: string;
  testID: string;
  value: string;
}

export type RoutineOverdueVM = ReturnType<typeof useRoutineOverdueViewModel>;

const ids = routineTestIds.overdue;

// Spec 179: the Overdue screen. One read (what is overdue, the missed of the last 7 days and the turn alerts); the
// groups, the chips and the filters are views over it, the clock flips an item to missed at midnight without a reload
// and every write is the shared Today one.
function useRoutineOverdueViewModel() {
  const isFocused = useIsFocused();
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const { openModal } = useModalNavigation();
  const meId = useUser().data?.profile?.id ?? "";
  const owners = useOwners().data;
  const ui = useOverdueUiState(meId);
  // Spec 180 FR 19: a turn alert opens `/routines/overdue?person=<memberId>`: that chip wins over the stored one, then
  // the param goes. An unknown person shows "All" for this visit and leaves the stored chip alone.
  const params = useLocalSearchParams<{ person?: string }>();
  const [personOverride, setPersonOverride] = useState<string>();
  const [ownerFilter, setOwnerFilter] = useState(ALL_OWNERS);
  const [routineIds, setRoutineIds] = useState<string[]>([]);
  const [filterOpen, setFilterOpen] = useState(false);
  const [missedOpen, setMissedOpen] = useState<boolean>();
  const ownerId = ownerFilter === ALL_OWNERS ? undefined : ownerFilter;
  const query = useRoutineOverdue({ ownerId });
  const data = query.data;
  const clock = useMinuteClock(data?.timeZone);
  const mutations = useOccurrenceMutations({
    clock,
    doneToast: "overdue",
    meId,
  });

  // Refetch what went stale while another screen (a modal, the routine detail) was in front, and forget the client
  // routine filter when the screen loses focus.
  useEffect(() => {
    if (isFocused) {
      refetchStaleFetcherData([routineKeys.all()]);
    } else {
      setRoutineIds([]);
      setFilterOpen(false);
    }
  }, [isFocused]);

  useEffect(() => {
    if (!params.person || !data) {
      return;
    }

    const known =
      params.person === meId ||
      data.people.some((person) => person.userId === params.person);

    if (known) {
      ui.setPerson(params.person);
      setPersonOverride(undefined);
    } else {
      setPersonOverride(OVERDUE_ALL);
    }
    router.setParams({ person: undefined });
  }, [params.person, data]);

  const members = useMemo(
    () =>
      new Map(
        (data?.people ?? []).map((person) => [
          person.userId,
          { name: person.name },
        ]),
      ),
    [data],
  );
  const ctx: OverdueContext | undefined = useMemo(
    () =>
      data
        ? { clock, languageTag, meId, members, overdue: data, t }
        : undefined,
    [data, clock, languageTag, meId, members, t],
  );
  const activeRoutineIds = useMemo(
    () => routineIds.filter((id) => data?.routines[id] !== undefined),
    [routineIds, data],
  );
  const grouped = useMemo(
    () =>
      data
        ? groupRoutineOverdue({
            clock,
            filterRoutineIds: activeRoutineIds,
            meId,
            overdue: data,
            person: personOverride ?? ui.person,
          })
        : undefined,
    [data, clock, activeRoutineIds, meId, ui.person, personOverride],
  );

  const chips: OverdueChipUI[] = (grouped?.chips ?? []).map((chip) => {
    const name = data?.people.find(
      (person) => person.userId === chip.key,
    )?.name;
    const labels = {
      all: t("routines.overdue.chip.all", { count: chip.count }),
      mine: t("routines.overdue.chip.mine", { count: chip.count }),
      person: t("routines.overdue.chip.person", {
        count: chip.count,
        name: name ?? t("routines.formerMember"),
      }),
      unassigned: t("routines.overdue.chip.unassigned", { count: chip.count }),
    };

    return {
      label: labels[chip.kind],
      testID: ids.chip(chip.key),
      value: chip.key,
    };
  });
  const alerts: OverdueAlertUI[] = ctx
    ? ctx.overdue.alerts.map((alert) => toAlertUI(alert, ctx))
    : [];
  const groups =
    ctx && grouped
      ? grouped.groups.map((group) => ({
          ...toGroupUI(group, ctx),
          rows: group.items.map((item) =>
            toOverdueRowUI(item, ctx.overdue.alerts, ctx),
          ),
        }))
      : [];
  const missed =
    ctx && grouped ? grouped.missed.map((g) => toMissedUI(g, ctx)) : [];

  const readable = owners ?? [];
  const personal = readable.find((owner) => owner.type === OwnerType.USER);
  const families = readable
    .filter((owner) => owner.type === OwnerType.FAMILY)
    .sort(
      (a, b) =>
        Number(a.archived) - Number(b.archived) || a.name.localeCompare(b.name),
    );
  const ownerChips =
    readable.length > 1
      ? [
          {
            label: t("routines.today.chipAll"),
            testID: ids.ownerAll,
            value: ALL_OWNERS,
          },
          ...families.map((family) => ({
            label: family.name,
            testID: ids.owner(family.id),
            value: family.id,
          })),
          ...(personal
            ? [
                {
                  label: t("routines.today.chipPersonal"),
                  testID: ids.owner(personal.id),
                  value: personal.id,
                },
              ]
            : []),
        ]
      : [];
  const filterOptions = Object.entries(data?.routines ?? {})
    .map(([id, ref]) => ({
      label: ref.name,
      testID: ids.filterOption(id),
      value: id,
    }))
    .sort((a, b) => a.label.localeCompare(b.label));

  // Menu entries open a modal route: the menu has closed first, so the push waits one tick.
  function openLater(open: () => void) {
    setTimeout(open, 0);
  }

  function paramsOf(model: OccurrenceUI) {
    return {
      date: model.dueDate,
      dueDate: model.dueDate,
      ownerId: data?.routines[model.occurrence.routineId]?.owner.id,
      routineId: model.occurrence.routineId,
      taskId: model.taskId,
    };
  }

  const empty = !!grouped && grouped.total === 0;
  const hasFilter = activeRoutineIds.length > 0 || grouped?.person !== "all";

  return {
    alerts,
    chips,
    empty,
    errorKey:
      query.error && !data
        ? ("routines.overdue.errorLoad" as const)
        : undefined,
    filter: {
      label:
        activeRoutineIds.length === 0
          ? t("routines.overdue.filter.routinesAll")
          : t("routines.overdue.filter.routinesSome", {
              count: activeRoutineIds.length,
            }),
      onApply: () => setFilterOpen(false),
      onChange: setRoutineIds,
      onClose: () => setFilterOpen(false),
      onOpen: () => setFilterOpen(true),
      open: filterOpen,
      options: filterOptions,
      selected: activeRoutineIds,
    },
    groups,
    hasFilter,
    isLoading: query.isFetching && !data,
    meId,
    missed,
    missedCount: grouped?.missedCount ?? 0,
    missedOpen,
    mutations,
    onBack: () => {
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace("/routines/today" as never);
      }
    },
    onChangeOwner: (model: OccurrenceUI) =>
      openLater(() =>
        openModal("routines_change_owner", {
          dueDate: model.dueDate,
          taskId: model.taskId,
        }),
      ),
    // Spec 190 FR 16: the badge and the "Comments" item open the conversation of the occurrence.
    onComments: (model: OccurrenceUI) =>
      openLater(() => openModal("routines_comments", paramsOf(model))),
    onDoNow: (row: OverdueRowUI) => {
      void mutations.markDone(row.ui.occurrence);
    },
    onMarkBy: (model: OccurrenceUI) =>
      openLater(() => openModal("routines_mark_by", paramsOf(model))),
    onMarkDoneMissed: (item: OverdueMissedItemUI) => {
      void mutations.markDone(item.ui.occurrence);
    },
    // Spec 185 FR 22: "Mark done with a note" opens the Mark done dialog (the menu has closed first).
    onMarkNote: (model: OccurrenceUI) =>
      openLater(() => openModal("routines_mark_done", paramsOf(model))),
    onOpenAlertTask: (alert: OverdueAlertUI) => {
      const routineId = data?.alerts.find(
        (candidate) => candidate.taskId === alert.taskId,
      )?.routineId;

      if (routineId) {
        openLater(() =>
          openModal("routines_task_form", { id: alert.taskId, routineId }),
        );
      }
    },
    onOpenTask: (model: OccurrenceUI) =>
      openLater(() =>
        openModal("routines_task_form", {
          id: model.taskId,
          routineId: model.occurrence.routineId,
        }),
      ),
    onOwnerChange: setOwnerFilter,
    onPersonChange: (value: string) => {
      setPersonOverride(undefined);
      ui.setPerson(value);
    },
    onRetry: async () => query.refetch(),
    onSeeWeek: () => router.push("/routines/week" as never),
    onSkip: (model: OccurrenceUI) =>
      openLater(() => openModal("routines_skip", paramsOf(model))),
    onSkipAll: (group: { taskId: string }) => {
      const dueDates = grouped?.skipAll[group.taskId] ?? [];
      const first = (data?.overdue ?? [])
        .concat(data?.missed ?? [])
        .find((item) => item.taskId === group.taskId);

      openLater(() =>
        openModal("routines_skip_all", {
          dueDates: dueDates.join(","),
          ownerId: first && data?.routines[first.routineId]?.owner.id,
          routineId: first?.routineId,
          taskId: group.taskId,
        }),
      );
    },
    onToggleMissed: (open: boolean) => setMissedOpen(!open),
    // Spec 182 FR 2: the menu has closed first, so the push waits one tick (a screen, not a modal).
    onViewHistory: (model: OccurrenceUI) =>
      openLater(() =>
        router.push(`/routines/tasks/${model.taskId}/history` as never),
      ),
    ownerChips,
    ownerFilter,
    person: grouped?.person ?? OVERDUE_ALL,
    ruleBody: t("routines.overdue.rule.body"),
    ruleSpecial: t("routines.overdue.rule.special"),
    today: data?.today ?? clock.today,
  };
}

export default useRoutineOverdueViewModel;

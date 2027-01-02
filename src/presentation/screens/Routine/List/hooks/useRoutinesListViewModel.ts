import { useIsFocused } from "@react-navigation/native";
import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { useUser } from "@application/providers/user";
import { routineKeys } from "@application/queryKeys/routineKeys";
import { useCases } from "@application/useCases";
import {
  RoutinesPage,
  RoutineSummary,
} from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import {
  refetchStaleFetcherData,
  useMutation,
  useQuery,
} from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import { useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import { TranslationKeys } from "@presentation/i18n/types";
import { ALL_OWNERS } from "@screens/Financial/models/ownerOptions";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import useMembersByUser from "@screens/Routine/hooks/useMembersByUser";
import useRoutineTemplates from "@screens/Routine/hooks/useRoutineTemplates";
import { routineErrorKey } from "@screens/Routine/models/routineErrors";
import { GROUP_ICONS } from "@screens/Routine/models/templateGroups";
import { templateTint } from "@screens/Routine/models/templateTints";
import routineTestIds from "@screens/Routine/testIds";

import RoutineCardUIModel from "../models/RoutineCardUIModel";

export interface OwnerChip {
  id: string;
  label: string;
  testID: string;
  value: string;
}

export type RoutinesListVM = ReturnType<typeof useRoutinesListViewModel>;

export default useRoutinesListViewModel;

// Spec 173 FR 20-22, 24: the routines the user reads (owner chips when there is more than one owner, the archived list
// as a filter state), keyset pages of 50.
function useRoutinesListViewModel() {
  const isFocused = useIsFocused();
  const { t } = useTranslation();
  const { openModal } = useModalNavigation();
  const owners = useOwners().data;
  const selfId = useUser().data?.profile.id ?? "";
  const [filter, setFilter] = useState(ALL_OWNERS);
  const [archived, setArchived] = useState(false);
  const [more, setMore] = useState<{
    cursor: null | string;
    items: RoutineSummary[];
  }>();
  const [loadingMore, setLoadingMore] = useState(false);
  const [deleting, setDeleting] = useState<{
    comments: number;
    marks: number;
    routine: RoutineSummary;
  }>();
  const [preparing, setPreparing] = useState<string>();
  const [actionError, setActionError] = useState<TranslationKeys>();
  const ownerId = filter === ALL_OWNERS ? undefined : filter;
  const ownQuery = filter !== ALL_OWNERS || archived;

  // The chips count from the unfiltered active list, which is also the list itself until a filter is chosen.
  const allQuery = useQuery<RoutinesPage>({
    cacheKey: routineKeys.list(ALL_OWNERS, false),
    fetch: async () => useCases.getRoutinesUseCase.execute({ archived: false }),
  });
  const filteredQuery = useQuery<RoutinesPage>({
    cacheKey: routineKeys.list(filter, archived),
    enabled: ownQuery,
    fetch: async () =>
      useCases.getRoutinesUseCase.execute({ archived, ownerId }),
  });
  const query = ownQuery ? filteredQuery : allQuery;
  // Spec 184 FR 21: no routine at all (active or archived, every owner): the empty state offers the five groups. The templates
  // are read only then, so the list keeps its requests for a user with routines.
  const allCounts = allQuery.data?.counts;
  const hasNoRoutines =
    !!allCounts && allCounts.active + allCounts.archived === 0;
  const templates = useRoutineTemplates({ enabled: hasNoRoutines });

  useEffect(() => {
    setMore(undefined);
  }, [query.data, filter, archived]);

  useEffect(() => {
    if (isFocused) {
      refetchStaleFetcherData([routineKeys.all()]);
    }
  }, [isFocused]);

  const items = useMemo(
    () => [...(query.data?.items ?? []), ...(more?.items ?? [])],
    [query.data, more],
  );
  const familyIds = useMemo(
    () =>
      items
        .filter((item) => item.owner.type === OwnerType.FAMILY)
        .map((item) => item.owner.id),
    [items],
  );
  const members = useMembersByUser(familyIds);
  const readable = owners ?? [];
  const showOwner = readable.length > 1;
  const nextCursor =
    more === undefined ? (query.data?.nextCursor ?? null) : more.cursor;
  const counts = query.data?.counts ?? { active: 0, archived: 0 };
  const allItems = allQuery.data?.items ?? [];

  function countOf(owner: { id: string; type: OwnerType }) {
    return allItems.filter((item) =>
      owner.type === OwnerType.USER
        ? item.owner.type === OwnerType.USER
        : item.owner.id === owner.id,
    ).length;
  }

  function writableOwnerId(): string | undefined {
    const chosen = readable.find((owner) => owner.id === filter);

    return chosen && !chosen.archived ? chosen.id : undefined;
  }

  const personal = readable.find((owner) => owner.type === OwnerType.USER);
  const families = readable
    .filter((owner) => owner.type === OwnerType.FAMILY)
    .sort(
      (a, b) =>
        Number(a.archived) - Number(b.archived) || a.name.localeCompare(b.name),
    );
  const chips: OwnerChip[] = showOwner
    ? [
        {
          id: "all",
          label: t("routines.list.chipAll", {
            count: allQuery.data?.counts.active ?? 0,
          }),
          testID: routineTestIds.list.chipAll,
          value: ALL_OWNERS,
        },
        ...(personal
          ? [
              {
                id: "personal",
                label: t("routines.list.chipPersonal", {
                  count: countOf(personal),
                }),
                testID: routineTestIds.list.chipPersonal,
                value: personal.id,
              },
            ]
          : []),
        ...families.map((family) => ({
          id: family.id,
          label: t("routines.list.chipOwner", {
            count: countOf(family),
            name: family.name,
          }),
          testID: routineTestIds.list.chipOwner(family.id),
          value: family.id,
        })),
      ]
    : [];

  const groupTiles = (templates.data?.groups ?? []).map((group) => {
    const presets = (templates.data?.presets ?? []).filter(
      (preset) => preset.group === group.key,
    );
    const color = presets[0]?.color ?? "";

    return {
      count: t(pluralKey("routines.empty.templatesCount", presets.length), {
        count: presets.length,
      }),
      icon: GROUP_ICONS[group.key],
      key: group.key,
      label: group.name,
      testID: routineTestIds.list.emptyGroup(group.key),
      tileColor: color,
      tint: templateTint(color),
    };
  });

  const cards = items.map(
    (item) => new RoutineCardUIModel(item, { members, selfId, showOwner, t }),
  );

  const reactivate = useMutation({
    cacheKey: [useCases.reactivateRoutineUseCase.uniqueName],
    fetch: async (id: string) => useCases.reactivateRoutineUseCase.execute(id),
  });
  const remove = useMutation({
    cacheKey: [useCases.deleteRoutineUseCase.uniqueName],
    fetch: async (id: string) => useCases.deleteRoutineUseCase.execute(id),
  });

  useEffect(() => {
    if (reactivate.status === "success" || remove.status === "success") {
      setDeleting(undefined);
      setActionError(undefined);
      void invalidateRoutines({ finance: true });
    }
  }, [reactivate.status, remove.status]);

  useEffect(() => {
    const error = reactivate.error ?? remove.error;

    if (error) {
      setDeleting(undefined);
      setActionError(routineErrorKey(error));
    }
  }, [reactivate.error, remove.error]);

  async function onLoadMore() {
    if (!nextCursor || loadingMore) {
      return;
    }

    setLoadingMore(true);

    try {
      const page = await useCases.getRoutinesUseCase.execute({
        archived,
        cursor: nextCursor,
        ownerId,
      });

      setMore((current) => ({
        cursor: page.nextCursor,
        items: [...(current?.items ?? []), ...page.items],
      }));
    } finally {
      setLoadingMore(false);
    }
  }

  return {
    actionError,
    archived,
    archivedCount: counts.archived,
    canLoadMore: !!nextCursor,
    cards,
    chips,
    deleting,
    errorKey:
      query.error && !query.data ? ("routines.list.error" as const) : undefined,
    filter,
    groupTiles,
    hasNoRoutines,
    isEmpty: !!query.data && items.length === 0,
    isLoading: query.isFetching && !query.data,
    isLoadingMore: loadingMore,
    isMutating: reactivate.isFetching || remove.isFetching,
    onArchivedToggle: () => {
      setActionError(undefined);
      setArchived((value) => !value);
    },
    onCardPress: (id: string) => router.push(`/routines/detail/${id}` as never),
    onDeleteCancel: () => setDeleting(undefined),
    onDeleteConfirm: () => {
      if (deleting) {
        remove.mutate(deleting.routine.id);
      }
    },
    // The list carries no mark count: the detail is read once, only when the confirmation is about to open.
    onDeletePress: async (id: string) => {
      const routine = items.find((item) => item.id === id);

      if (!routine || preparing) {
        return;
      }

      setPreparing(id);
      setActionError(undefined);

      try {
        const detail = await useCases.getRoutineUseCase.execute(id);

        setDeleting({
          comments: detail.commentCount,
          marks: detail.markCount,
          routine,
        });
      } catch (error) {
        setActionError(routineErrorKey(error));
      } finally {
        setPreparing(undefined);
      }
    },
    onFilterChange: (value: string) => {
      setActionError(undefined);
      setFilter(value);
    },
    // Spec 184 decision 9: "New routine" opens the choice; the owner chip selected in the list is the default owner when the user
    // can write it.
    onGroupTile: (group: string) =>
      router.push({
        params: { group },
        pathname: "/routines/templates",
      } as never),
    onLoadMore,
    onNewPress: () =>
      openModal("routines_new", {
        ownerId: writableOwnerId(),
      }),
    onReactivate: (id: string) => reactivate.mutate(id),
    onRetry: async () => query.refetch(),
    onScratch: () => openModal("routines_routine_form"),
    onTemplatesPress: () => router.push("/routines/templates" as never),
    preparingDeleteId: preparing,
    showChips: showOwner,
  };
}

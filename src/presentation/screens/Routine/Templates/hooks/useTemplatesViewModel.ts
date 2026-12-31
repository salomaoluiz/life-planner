import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { useUser } from "@application/providers/user";
import { useCases } from "@application/useCases";
import { useMutation } from "@infrastructure/fetcher";
import { useTranslation } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import { RoutineMenuItem } from "@screens/Routine/components/RoutineMenu";
import invalidateRoutineTemplates from "@screens/Routine/hooks/invalidateRoutineTemplates";
import useRoutineTemplates from "@screens/Routine/hooks/useRoutineTemplates";
import { routineErrorKey } from "@screens/Routine/models/routineErrors";
import routineTestIds from "@screens/Routine/testIds";

import {
  buildTemplatesModel,
  parseTemplatesFilter,
  TemplateCardUI,
  TemplatesFilter,
} from "../models/TemplatesUIModel";
import useTemplatesUiState from "./useTemplatesUiState";

export type TemplatesVM = ReturnType<typeof useTemplatesViewModel>;

const ids = routineTestIds.templates;

// Spec 184 FR 19-20: the Templates screen. One read (the presets and the user's templates); the chips, the sections and the
// cards are views over it. "Use" opens the review of the New routine modal, "Rename" the small modal, "Delete" a confirmation.
function useTemplatesViewModel() {
  const { t } = useTranslation();
  const { openModal } = useModalNavigation();
  const meId = useUser().data?.profile?.id ?? "";
  const ui = useTemplatesUiState(meId);
  // Spec 184 FR 21: a group tile of the empty list opens `/routines/templates?group=PET`: that filter wins once, then a
  // chip tap takes over (the stored chip is left alone). The param is not cleared (clearing it with setParams lost the filter on web).
  const params = useLocalSearchParams<{ group?: string }>();
  const [override, setOverride] = useState<TemplatesFilter>();
  const [menuFor, setMenuFor] = useState<null | string>(null);
  const [deleting, setDeleting] = useState<null | { id: string; name: string }>(
    null,
  );
  const query = useRoutineTemplates();
  const data = query.data;
  const filter = override ?? ui.filter;

  useEffect(() => {
    if (params.group) {
      const next = parseTemplatesFilter(params.group);
      setOverride(next);
    }
  }, [params.group]);

  const remove = useMutation({
    cacheKey: [useCases.deleteRoutineTemplateUseCase.uniqueName],
    fetch: async (id: string) =>
      useCases.deleteRoutineTemplateUseCase.execute(id),
  });

  useEffect(() => {
    if (remove.status === "success") {
      void invalidateRoutineTemplates();
      setDeleting(null);
    }
  }, [remove.status]);

  const model = useMemo(
    () => (data ? buildTemplatesModel(data, filter, t) : undefined),
    [data, filter, t],
  );

  function menuItems(card: TemplateCardUI): RoutineMenuItem[] {
    return [
      {
        key: "use",
        label: t("routines.templates.use"),
        onPress: () => openModal("routines_new", { templateId: card.id }),
        testID: ids.menuUse(card.id),
      },
      {
        disabled: !card.canWrite,
        key: "rename",
        label: t("routines.templates.rename"),
        onPress: () => openModal("routines_template_edit", { id: card.id }),
        testID: ids.menuRename(card.id),
      },
      {
        destructive: true,
        disabled: !card.canWrite,
        key: "delete",
        label: t("routines.templates.delete"),
        onPress: () => {
          remove.reset();
          setDeleting({ id: card.id, name: card.name });
        },
        testID: ids.menuDelete(card.id),
      },
    ];
  }

  return {
    actionError: remove.error ? routineErrorKey(remove.error) : undefined,
    deleting,
    errorKey:
      query.error && !data ? ("routines.templates.error" as const) : undefined,
    filter,
    isDeleting: remove.isFetching,
    isLoading: query.isFetching && !data,
    menuFor,
    menuItems,
    model,
    onBack: () => {
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace("/routines" as never);
      }
    },
    onDeleteCancel: () => setDeleting(null),
    onDeleteConfirm: () => {
      if (deleting) {
        remove.mutate(deleting.id);
      }
    },
    onFilter: (next: TemplatesFilter) => {
      setOverride(undefined);
      ui.setFilter(next);
    },
    onMenu: (id: string) => setMenuFor(menuFor === id ? null : id),
    onMenuClose: () => setMenuFor(null),
    onNew: () => openModal("routines_new"),
    onRetry: async () => query.refetch(),
    onUse: (card: TemplateCardUI) =>
      openModal(
        "routines_new",
        card.isPreset ? { presetKey: card.id } : { templateId: card.id },
      ),
  };
}

export default useTemplatesViewModel;

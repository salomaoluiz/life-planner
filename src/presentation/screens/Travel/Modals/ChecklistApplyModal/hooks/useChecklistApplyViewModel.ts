import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { TripRefused } from "@domain/entities/errors";
import {
  ChecklistPresetKey,
  ChecklistTemplateItem,
  ChecklistTemplatesResult,
  TripChecklist,
} from "@domain/entities/travel/TripChecklistEntities";
import { Trip } from "@domain/entities/travel/TripEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import { useTranslationLocale } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import {
  PRESET_PREFIX,
  previewApply,
  TEMPLATE_PREFIX,
} from "@screens/Travel/models/checklistModel";
import { localToday } from "@screens/Travel/models/tripDates";

export type ChecklistApplyVM = ReturnType<typeof useChecklistApplyViewModel>;

export default useChecklistApplyViewModel;

const MAX_TEMPLATES = 5;

// Spec 155 FR 15 and section 8: pick presets and own templates (the suggested preset starts selected), see what will
// be created and what is skipped, apply. The server answer is the truth: the toast says what it did.
function useChecklistApplyViewModel() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  const { closeModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const locale = languageTag.startsWith("pt") ? "pt-BR" : "en-US";
  const today = localToday();
  const [selected, setSelected] = useState<string[]>([]);
  const [started, setStarted] = useState(false);
  const [loaded, setLoaded] = useState<Record<string, ChecklistTemplateItem[]>>(
    {},
  );

  const tripQuery = useQuery<Trip>({
    cacheKey: travelKeys.trip(tripId),
    fetch: async () => useCases.getTripUseCase.execute({ id: tripId, today }),
  });
  const checklistQuery = useQuery<TripChecklist>({
    cacheKey: travelKeys.checklist(tripId),
    fetch: async () =>
      useCases.getTripChecklistUseCase.execute({ today, tripId }),
  });
  const templatesQuery = useQuery<ChecklistTemplatesResult>({
    cacheKey: travelKeys.checklistTemplates(locale),
    fetch: async () => useCases.getChecklistTemplatesUseCase.execute(locale),
  });
  const apply = useMutation({
    cacheKey: [useCases.applyChecklistTemplatesUseCase.uniqueName],
    fetch: useCases.applyChecklistTemplatesUseCase.execute,
  });
  const checklist = checklistQuery.data;
  const templates = templatesQuery.data;
  const trip = tripQuery.data;

  // The suggested preset starts selected, once.
  useEffect(() => {
    if (!started && checklist) {
      setStarted(true);
      setSelected([`${PRESET_PREFIX}${checklist.suggestedPreset}`]);
    }
  }, [started, checklist]);

  // The items of a selected own template (the list only carries counts).
  useEffect(() => {
    selected
      .filter((key) => key.startsWith(TEMPLATE_PREFIX))
      .forEach((key) => {
        const id = key.slice(TEMPLATE_PREFIX.length);

        if (loaded[key]) {
          return;
        }
        void useCases.getChecklistTemplateUseCase.execute(id).then((read) =>
          setLoaded((current) => ({
            ...current,
            [key]: read.template.items,
          })),
        );
      });
  }, [selected, loaded]);

  useEffect(() => {
    if (apply.status === "success") {
      void invalidateTravel();
      // Closed at once: the modal would otherwise cover the list for the time of a toast.
      closeModal();
    }
  }, [apply.status, closeModal]);

  const sources = useMemo(
    () =>
      selected.flatMap((key) => {
        if (key.startsWith(PRESET_PREFIX)) {
          const preset = templates?.presets.find(
            (item) => item.key === key.slice(PRESET_PREFIX.length),
          );

          return preset ? [preset.items] : [];
        }

        return loaded[key] ? [loaded[key]] : [];
      }),
    [selected, templates, loaded],
  );
  const preview = useMemo(
    () =>
      trip && checklist
        ? previewApply(
            sources,
            trip,
            checklist.lookups?.travelers ?? trip.travelers,
            checklist.items,
            today,
            languageTag,
          )
        : { created: 0, more: 0, rows: [], skipped: 0 },
    [sources, trip, checklist, today, languageTag],
  );

  function onToggle(key: string) {
    setSelected((current) => {
      if (current.includes(key)) {
        return current.filter((item) => item !== key);
      }

      return current.length >= MAX_TEMPLATES ? current : [...current, key];
    });
  }

  const failure = apply.error;
  let failureKey: TranslationKeys | undefined;

  if (
    failure instanceof TripRefused &&
    failure.tripCode === "TRIP_CHECKLIST_LIMIT"
  ) {
    failureKey = "travel.checklistForm.limit";
  } else if (failure) {
    failureKey = "travel.checklistApply.error";
  }

  return {
    canStartEmpty: !!checklist && checklist.items.length === 0,
    failureKey,
    isApplying: apply.status === "pending",
    isLoading: !checklist || !templates || !trip,
    isSelected: (key: string) => selected.includes(key),
    mine: templates?.items ?? [],
    onApply: () =>
      apply.mutate({
        locale,
        templates: selected.map((key) =>
          key.startsWith(PRESET_PREFIX)
            ? { preset: key.slice(PRESET_PREFIX.length) as ChecklistPresetKey }
            : { templateId: key.slice(TEMPLATE_PREFIX.length) },
        ),
        tripId,
      }),
    onClose: closeModal,
    onToggle,
    presets: templates?.presets ?? [],
    preview,
    selectedCount: selected.length,
    suggested: checklist?.suggestedPreset,
    travelerCount: (checklist?.lookups?.travelers ?? trip?.travelers ?? [])
      .length,
  };
}

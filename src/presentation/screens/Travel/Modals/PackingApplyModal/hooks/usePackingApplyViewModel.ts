import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { TripRefused } from "@domain/entities/errors";
import {
  PackingPresetKey,
  PackingTemplateItem,
  PackingTemplatesResult,
  TripPacking,
} from "@domain/entities/travel/TripPackingEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import { useTranslationLocale } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import {
  PRESET_PREFIX,
  previewApply,
  TEMPLATE_PREFIX,
} from "@screens/Travel/models/packingModel";

export type PackingApplyVM = ReturnType<typeof usePackingApplyViewModel>;

export default usePackingApplyViewModel;

const MAX_TEMPLATES = 5;

// Spec 156 FR 16, 20 and section 8: the preset starts selected on an empty list, "For whom" chips (shared by default;
// the traveler of the "My bag" filter comes in `travelerId`), a preview with the same duplicate rule as the server.
function usePackingApplyViewModel() {
  const { travelerId, tripId } = useLocalSearchParams<{
    travelerId?: string;
    tripId: string;
  }>();
  const { closeModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const locale = getLocale().languageTag.startsWith("pt") ? "pt-BR" : "en-US";
  const [selected, setSelected] = useState<string[]>([]);
  const [started, setStarted] = useState(false);
  const [target, setTarget] = useState<string | undefined>(travelerId);
  const [loaded, setLoaded] = useState<Record<string, PackingTemplateItem[]>>(
    {},
  );

  const packingQuery = useQuery<TripPacking>({
    cacheKey: travelKeys.packing(tripId),
    fetch: async () => useCases.getTripPackingUseCase.execute({ tripId }),
  });
  const templatesQuery = useQuery<PackingTemplatesResult>({
    cacheKey: travelKeys.packingTemplates(locale),
    fetch: async () => useCases.getPackingTemplatesUseCase.execute(locale),
  });
  const apply = useMutation({
    cacheKey: [useCases.applyPackingTemplatesUseCase.uniqueName],
    fetch: useCases.applyPackingTemplatesUseCase.execute,
  });
  const packing = packingQuery.data;
  const templates = templatesQuery.data;
  const empty = !!packing && (packing.items?.length ?? 0) === 0;

  // FR 16: "Basic bag" starts selected on an empty list, once.
  useEffect(() => {
    if (!started && packing && templates) {
      setStarted(true);
      if (empty && templates.presets.length > 0) {
        setSelected([`${PRESET_PREFIX}${templates.presets[0].key}`]);
      }
    }
  }, [started, packing, templates, empty]);

  // The items of a selected own template (the list only carries counts).
  useEffect(() => {
    selected
      .filter((key) => key.startsWith(TEMPLATE_PREFIX) && !loaded[key])
      .forEach((key) => {
        void useCases.getPackingTemplateUseCase
          .execute(key.slice(TEMPLATE_PREFIX.length))
          .then((read) =>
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
  const travelers = packing?.lookups?.travelers ?? [];
  const preview = useMemo(
    () => previewApply(sources, travelers, packing?.items ?? [], target),
    [sources, travelers, packing, target],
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
    failure.tripCode === "TRIP_PACKING_LIMIT"
  ) {
    failureKey = "travel.packingForm.limit";
  } else if (failure) {
    failureKey = "travel.packingApply.error";
  }

  return {
    canStartEmpty: empty,
    failureKey,
    isApplying: apply.status === "pending",
    isLoading: !packing || !templates,
    isSelected: (key: string) => selected.includes(key),
    mine: templates?.items ?? [],
    onApply: () =>
      apply.mutate({
        locale,
        templates: selected.map((key) =>
          key.startsWith(PRESET_PREFIX)
            ? { preset: key.slice(PRESET_PREFIX.length) as PackingPresetKey }
            : { templateId: key.slice(TEMPLATE_PREFIX.length) },
        ),
        travelerId: target ?? null,
        tripId,
      }),
    onClose: closeModal,
    onTarget: (value: string) =>
      setTarget(value === "shared" ? undefined : value),
    onToggle,
    presets: templates?.presets ?? [],
    preview,
    selectedCount: selected.length,
    target,
    travelers,
  };
}

import { useMemo, useState } from "react";

import { TreeNode } from "@components";
import { CurrencyCode } from "@domain/entities/financial/Currency";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import { useBreakpoint } from "@presentation/theme";
import { toTreeNodes } from "@presentation/utils/categoryTreeNodes";
import useIncludeInbox from "@screens/Financial/hooks/useIncludeInbox";
import useFilterOptions, {
  SourceOption,
} from "@screens/Financial/Transactions/hooks/useFilterOptions";
import {
  FilterOrigin,
  FilterPeriod,
  FilterSituation,
  periodPreset,
  PeriodPreset,
  toDateKey,
  TransactionFilters,
  validatePeriod,
} from "@screens/Financial/Transactions/models/transactionFilters";

export interface FiltersModalParams {
  archivedOwnerIds: ReadonlySet<string>;
  // Spec 103: the currency the screen shows, offered only when there is more than one; applied with the filters.
  currency?: {
    onChange: (code: CurrencyCode) => void;
    options: CurrencyCode[];
    value: CurrencyCode;
  };
  filters: TransactionFilters;
  // The overview (spec 046) has its own period: the Period section is left out.
  hidePeriod?: boolean;
  // Compact only: the step the sheet opens on (the period chip opens it on "period").
  initialStep?: FiltersStep;
  onApply: (filters: TransactionFilters) => void;
  onClose: () => void;
  ownerIds: string[];
  // The ids of the scope chip on screen: pickers list what belongs to it.
  scopeOwnerIds: string[];
}
export type FiltersStep = "period" | "root" | "sources";

export type PeriodMode = "CUSTOM" | "NONE" | PeriodPreset;

const PRESETS: PeriodPreset[] = ["THIS_MONTH", "LAST_3_MONTHS", "THIS_YEAR"];

function clearedDraft() {
  return {
    accountIds: [],
    cardIds: [],
    categoryIds: [],
    origin: undefined,
    period: undefined,
    situation: undefined,
    tagIds: [],
    transfersOnly: undefined,
    tripId: undefined,
    tripName: undefined,
  };
}

function fromDateKey(key?: string) {
  if (!key) {
    return undefined;
  }

  const [year, month, day] = key.split("-").map(Number);

  return new Date(year, month - 1, day);
}

function modeOf(period?: FilterPeriod): PeriodMode {
  if (!period) {
    return "NONE";
  }

  const today = new Date();

  return (
    PRESETS.find((preset) => {
      const range = periodPreset(preset, today);

      return range.from === period.from && range.to === period.to;
    }) ?? "CUSTOM"
  );
}

function sameScope(ids: string[], scope: string[]) {
  return ids.some((id) => scope.includes(id));
}

// The draft of the Filters modal (mounted only while open, so it starts from the applied filters) (spec 045 FR 18-21): nothing reaches the list until "Apply filters".
function useFiltersModalViewModel(params: FiltersModalParams) {
  const localeTag = useLocaleTag();
  const { t } = useTranslation();
  const wide = useBreakpoint() !== "compact";
  const [draft, setDraft] = useState(params.filters);
  const [currencyDraft, setCurrencyDraft] = useState(params.currency?.value);
  // Spec 166 FR 19: the switch "Include To record" is applied with the filters; it is a device preference, not a filter.
  const [includeInbox, setIncludeInbox] = useIncludeInbox();
  const [includeInboxDraft, setIncludeInboxDraft] = useState(includeInbox);
  const [step, setStep] = useState<FiltersStep>(params.initialStep ?? "root");
  const [periodMode, setPeriodMode] = useState<PeriodMode>(
    modeOf(params.filters.period),
  );
  const [customFrom, setCustomFrom] = useState<Date | undefined>(
    fromDateKey(params.filters.period?.from),
  );
  const [customTo, setCustomTo] = useState<Date | undefined>(
    fromDateKey(params.filters.period?.to),
  );
  const options = useFilterOptions(params.ownerIds, true);

  // Both types share one tree: the badge tells an expense category from an income one (spec 051 FR 3).
  const categoryNodes = useMemo<TreeNode[]>(
    () =>
      toTreeNodes(
        options.categoryDtos.filter(
          (category) =>
            sameScope(category.scopeOwnerIds, params.scopeOwnerIds) &&
            category.scopeOwnerIds.some(
              (id) => !params.archivedOwnerIds.has(id),
            ),
        ),
        (category) =>
          t(
            category.type === "INCOME"
              ? "financial.transactions.filters.categories.typeIncome"
              : "financial.transactions.filters.categories.typeExpense",
          ),
      ),
    [options.categoryDtos, params.scopeOwnerIds, params.archivedOwnerIds, t],
  );

  // Archived accounts and cards are not offered, unless one is already in the filter applied when the modal opened (FR 13-14).
  const sourceGroups = useMemo(() => {
    const visible = options.sources.filter((source) => {
      const kept = (
        source.kind === "ACCOUNT"
          ? params.filters.accountIds
          : params.filters.cardIds
      ).includes(source.id);

      if (source.archived && !kept) {
        return false;
      }
      if (draft.origin === "ACCOUNT") {
        return source.kind === "ACCOUNT";
      }

      return draft.origin === "CARD" ? source.kind === "CARD" : true;
    });

    return {
      accounts: visible.filter((source) => source.kind === "ACCOUNT"),
      cards: visible.filter((source) => source.kind === "CARD"),
    };
  }, [
    options.sources,
    draft.origin,
    params.filters.accountIds,
    params.filters.cardIds,
  ]);

  const tagsInScope = useMemo(
    () =>
      options.tags.filter((tag) =>
        sameScope(tag.scopeOwnerIds, params.scopeOwnerIds),
      ),
    [options.tags, params.scopeOwnerIds],
  );
  const tagNames = useMemo(() => {
    const names: string[] = [];

    draft.tagIds.forEach((id) => {
      const name = options.tags.find((tag) => tag.id === id)?.name;

      if (
        name &&
        !names.some((item) => item.toLowerCase() === name.toLowerCase())
      ) {
        names.push(name);
      }
    });

    return names;
  }, [draft.tagIds, options.tags]);
  const tagSuggestions = useMemo(() => {
    const seen = new Set<string>();

    return tagsInScope
      .filter((tag) => {
        const key = tag.name.toLowerCase();

        if (seen.has(key)) {
          return false;
        }
        seen.add(key);

        return true;
      })
      .map((tag) => ({ id: tag.id, label: tag.name }));
  }, [tagsInScope]);

  const period = periodMode === "CUSTOM" ? customPeriod() : draft.period;
  const periodValidation =
    periodMode === "CUSTOM" && period
      ? validatePeriod(period.from, period.to)
      : ({ ok: true } as const);
  const periodIncomplete = periodMode === "CUSTOM" && !period;
  const periodError = periodValidation.ok
    ? undefined
    : {
        date: new Intl.DateTimeFormat(localeTag).format(
          fromDateKey(periodValidation.maxTo),
        ),
      };
  const canApply = periodValidation.ok && !periodIncomplete;

  function customPeriod(): FilterPeriod | undefined {
    return customFrom && customTo
      ? { from: toDateKey(customFrom), to: toDateKey(customTo) }
      : undefined;
  }

  function applied(): TransactionFilters {
    return { ...draft, period: periodMode === "NONE" ? undefined : period };
  }

  function chooseMode(mode: PeriodMode) {
    // Pressing the chosen preset again goes back to "no period".
    const next = mode === periodMode ? "NONE" : mode;

    setPeriodMode(next);
    if (next === "NONE") {
      setDraft({ ...draft, period: undefined });
    } else if (next !== "CUSTOM") {
      setDraft({ ...draft, period: periodPreset(next, new Date()) });
    } else if (draft.period) {
      setCustomFrom(fromDateKey(draft.period.from));
      setCustomTo(fromDateKey(draft.period.to));
    }
  }

  function setOrigin(origin?: FilterOrigin) {
    // The picker follows the origin: the kind that is no longer listed is cleared.
    setDraft({
      ...draft,
      accountIds: origin === "CARD" ? [] : draft.accountIds,
      cardIds: origin === "ACCOUNT" ? [] : draft.cardIds,
      origin: origin === draft.origin ? undefined : origin,
    });
  }

  function toggleSource(source: SourceOption) {
    const key = source.kind === "ACCOUNT" ? "accountIds" : "cardIds";
    const current = draft[key];

    setDraft({
      ...draft,
      [key]: current.includes(source.id)
        ? current.filter((id) => id !== source.id)
        : [...current, source.id],
    });
  }

  function setTagNames(names: string[]) {
    const wanted = new Set(names.map((name) => name.toLowerCase()));

    setDraft({
      ...draft,
      tagIds: options.tags
        .filter((tag) => wanted.has(tag.name.toLowerCase()))
        .map((tag) => tag.id),
    });
  }

  return {
    canApply,
    categoryNodes,
    currency:
      params.currency && currencyDraft
        ? {
            onChange: setCurrencyDraft,
            options: params.currency.options,
            value: currencyDraft,
          }
        : undefined,
    customFrom,
    customTo,
    draft,
    hidePeriod: params.hidePeriod,
    includeInbox: { onChange: setIncludeInboxDraft, value: includeInboxDraft },
    onApply: () => {
      if (includeInboxDraft !== includeInbox) {
        setIncludeInbox(includeInboxDraft);
      }
      if (params.currency && currencyDraft !== params.currency.value) {
        params.currency.onChange(currencyDraft ?? params.currency.value);
      }
      params.onApply(applied());
      params.onClose();
    },
    onCategoriesChange: (categoryIds: string[]) =>
      setDraft({ ...draft, categoryIds }),
    onClearAll: () => {
      setDraft({ ...draft, ...clearedDraft() });
      setPeriodMode("NONE");
      setCustomFrom(undefined);
      setCustomTo(undefined);
    },
    onClose: params.onClose,
    onCustomFromChange: setCustomFrom,
    onCustomToChange: setCustomTo,
    onModeChange: chooseMode,
    onOriginChange: setOrigin,
    onSituationChange: (situation: FilterSituation) =>
      setDraft({
        ...draft,
        situation: situation === draft.situation ? undefined : situation,
      }),
    onSourceToggle: toggleSource,
    onStepChange: setStep,
    onTagsChange: setTagNames,
    onTransfersOnlyChange: () =>
      setDraft({
        ...draft,
        transfersOnly: draft.transfersOnly ? undefined : true,
      }),
    onTripChange: (id: string) => {
      const chosen = options.trips?.find((trip) => trip.id === id);

      setDraft({
        ...draft,
        tripId: chosen?.id,
        tripName: chosen?.name,
      });
    },
    periodError,
    periodMode,
    sourceGroups,
    step,
    tagNames,
    tagSuggestions,
    trips: options.trips ?? [],
    wide,
  };
}

export { PRESETS };
export default useFiltersModalViewModel;

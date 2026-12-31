import { useIsFocused } from "@react-navigation/native";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { useUser } from "@application/providers/user";
import { routineKeys } from "@application/queryKeys/routineKeys";
import { RoutineReportKind } from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { refetchStaleFetcherData } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import useRoutineReport from "@screens/Routine/hooks/useRoutineReport";
import { localToday } from "@screens/Routine/models/dates";
import routineTestIds from "@screens/Routine/testIds";

import {
  canShift,
  periodRange,
  shiftPeriod,
  switchKind,
} from "../models/periodLabels";
import RoutineSummaryUIModel, {
  SummaryPersonCard,
} from "../models/RoutineSummaryUIModel";
import useSummaryUiState, { SUMMARY_ALL } from "./useSummaryUiState";

export type RoutineSummaryVM = ReturnType<typeof useRoutineSummaryViewModel>;

export interface SummaryOwnerChip {
  label: string;
  testID: string;
  value: string;
}

const PERSONAL = "PERSONAL";
const ids = routineTestIds.summary;

// A deep-link start is used only when it is a real period start (a Monday or a 1st) inside the 12 months of the API; any
// other value falls back to the current period (FR 4).
export function validStart(
  kind: RoutineReportKind,
  start: unknown,
  today: string,
): string | undefined {
  if (typeof start !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(start)) {
    return undefined;
  }

  const date = new Date(`${start}T00:00:00Z`);
  const aligned =
    kind === "MONTH" ? start.endsWith("-01") : date.getUTCDay() === 1;
  const range = periodRange(kind, today);

  return aligned &&
    !Number.isNaN(date.getTime()) &&
    start >= range.first &&
    start <= range.last
    ? start
    : undefined;
}

function asKind(value: unknown): RoutineReportKind | undefined {
  return value === "WEEK" || value === "MONTH" ? value : undefined;
}

// A route param that is absent or empty reads as "not given".
function blank(value: string | undefined): string | undefined {
  if (!value) {
    return undefined;
  }

  return value;
}

// Spec 183 FR 1-4 and 11-20: Routines › Summary. One read per period and owner; the arrows and the kind switch only
// change the key, the owner chips come from the readable owners (only with more than one), the deep link of the report
// push seeds the state once.
function useRoutineSummaryViewModel() {
  const isFocused = useIsFocused();
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const { openModal } = useModalNavigation();
  const meId = useUser().data?.profile?.id ?? "";
  const params = useLocalSearchParams<{
    kind?: string;
    owner?: string;
    start?: string;
  }>();
  const owners = useOwners().data;
  const ui = useSummaryUiState(meId, {
    kind: asKind(params.kind),
    ownerId: blank(params.owner),
  });
  const [start, setStart] = useState<string | undefined>(() =>
    validStart(ui.kind, params.start, localToday()),
  );

  const readable = (owners ?? []).filter((owner) => !owner.archived);
  const personal = readable.find((owner) => owner.type === OwnerType.USER);
  const families = readable
    .filter((owner) => owner.type === OwnerType.FAMILY)
    .sort((a, b) => a.name.localeCompare(b.name));
  const chips: SummaryOwnerChip[] =
    readable.length > 1
      ? [
          {
            label: t("routines.today.chipAll"),
            testID: ids.owner(SUMMARY_ALL),
            value: SUMMARY_ALL,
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
                  testID: ids.owner(PERSONAL),
                  value: PERSONAL,
                },
              ]
            : []),
        ]
      : [];
  const ownerValue = chips.some((chip) => chip.value === ui.ownerId)
    ? ui.ownerId
    : SUMMARY_ALL;
  const ownerId = ownerValue === SUMMARY_ALL ? undefined : ownerValue;
  const query = useRoutineReport({ ownerId, period: ui.kind, start });
  const data = query.data;
  const model = useMemo(
    () =>
      data
        ? new RoutineSummaryUIModel(data, { languageTag, meId, t })
        : undefined,
    [data, languageTag, meId, t],
  );

  // Refetch what went stale while a modal or another screen was in front.
  useEffect(() => {
    if (isFocused) {
      refetchStaleFetcherData([routineKeys.all()]);
    }
  }, [isFocused]);

  function onKind(kind: RoutineReportKind) {
    if (kind === ui.kind) {
      return;
    }

    ui.setKind(kind);
    setStart(
      data
        ? switchKind({
            countUntil: data.period.countUntil,
            from: data.period.kind,
            start: data.period.start,
            to: kind,
            today: data.today,
          })
        : undefined,
    );
  }

  function shift(direction: -1 | 1) {
    if (
      !data ||
      !canShift(
        data.period.range,
        data.period.start,
        data.period.kind,
        direction,
      )
    ) {
      return;
    }

    setStart(shiftPeriod(data.period.kind, data.period.start, direction));
  }

  return {
    chips,
    errorKey:
      query.error && !data ? ("routines.summary.error" as const) : undefined,
    isLoading: query.isFetching && !data,
    kind: ui.kind,
    model,
    onCreate: () => router.push("/routines" as never),
    onKind,
    onNext: () => shift(1),
    onOwner: (value: string) => {
      ui.setOwnerId(value);
      setStart(undefined);
    },
    onPerson: (card: SummaryPersonCard) => {
      if (!data) {
        return;
      }

      openModal("routines_person_report", {
        ownerId: ownerId ?? SUMMARY_ALL,
        period: data.period.kind,
        start: data.period.start,
        userKey: card.userKey,
      });
    },
    onPrev: () => shift(-1),
    onRetry: async () => query.refetch(),
    onRoutine: (id: string) => router.push(`/routines/detail/${id}` as never),
    onTask: (taskId: string) =>
      router.push(`/routines/tasks/${taskId}/history` as never),
    ownerValue,
  };
}

export default useRoutineSummaryViewModel;

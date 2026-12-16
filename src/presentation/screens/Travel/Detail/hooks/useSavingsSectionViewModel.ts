import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { Trip } from "@domain/entities/travel/TripEntities";
import {
  SavingsGoal,
  SavingsGoalResult,
} from "@domain/entities/travel/TripSavingsEntities";
import { useQuery } from "@infrastructure/fetcher";
import { useTranslation, useTranslationLocale } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import { barShares, percentOf } from "@screens/Travel/models/savingsModel";
import { formatDay, localToday } from "@screens/Travel/models/tripDates";

export type SavingsSectionVM = ReturnType<typeof useSavingsSectionViewModel>;

export default useSavingsSectionViewModel;

const MONTHLY_DAY = 5;

// FR 16: the first date of the monthly transfer is the next day 5 (editable in the form).
export function nextTransferDay(today: string): string {
  const [year, month, day] = today.split("-").map(Number);
  // Day 5 of this month while it is still ahead, else of the next one.
  const moved = new Date(
    Date.UTC(year, day < MONTHLY_DAY ? month - 1 : month, MONTHLY_DAY),
  );

  return moved.toISOString().slice(0, 10);
}

// FR 16: the destination is the first savings account source, else the first account source.
export function transferDestination(goal: SavingsGoal): string | undefined {
  const accounts = goal.sources.filter((source) => source.accountId);
  const savings = accounts.find((source) => source.accountType === "SAVINGS");

  return (savings ?? accounts[0])?.accountId;
}

// Spec 161 section 8: the "Savings goal" section of the trip detail, right before the budget. The query is its own (a
// finance write marks it stale); the transfer forms are the 098 transfer form opened with the values of the goal.
function useSavingsSectionViewModel(trip: Trip, canWrite: boolean) {
  const { t } = useTranslation();
  const { getLocale } = useTranslationLocale();
  const { openModal } = useModalNavigation();
  const today = localToday();
  const query = useQuery<SavingsGoalResult>({
    cacheKey: travelKeys.savingsGoal(trip.id, today),
    fetch: async () =>
      useCases.getSavingsGoalUseCase.execute({ id: trip.id, today }),
  });
  const result = query.data;
  const goal = result?.goal ?? null;
  const readOnly = (result?.readOnly ?? false) || trip.readOnly;
  const languageTag = getLocale().languageTag;
  const canEdit = canWrite && !readOnly;
  const destination = goal ? transferDestination(goal) : undefined;

  function onCreateTransfer() {
    if (!goal || !destination) {
      return;
    }

    openModal("add_new_transaction", {
      savingsAmount: String(goal.perMonth ?? 0),
      savingsDescription: t("travel.savings.transfer.description", {
        trip: trip.name,
      }),
      savingsEnd: goal.deadline,
      savingsFirstDate: nextTransferDay(today),
      savingsToAccountId: destination,
      savingsTripId: trip.id,
    });
  }

  function onAdjust() {
    const transfer = goal?.transfer;

    if (!goal || !transfer?.nextTransferId) {
      return;
    }

    // FR 17: the existing series edit, from the next unpaid occurrence on.
    openModal("add_new_transaction", {
      savingsAmount: String(goal.perMonth ?? 0),
      savingsScope: "THIS_AND_NEXT",
      savingsTripId: trip.id,
      transferId: transfer.nextTransferId,
    });
  }

  return {
    bar: goal ? barShares(goal) : undefined,
    canAdjust: canEdit && !!goal?.transfer?.nextTransferId,
    canCreateTransfer: canEdit && !!destination,
    canEdit,
    deadlineLabel: goal ? formatDay(goal.deadline, languageTag, today) : "",
    errorKey:
      query.error && !result ? ("travel.savings.error" as const) : undefined,
    goal,
    hidden: readOnly && !goal,
    isEmpty: !!result && !goal,
    isLoading: query.isFetching && !result,
    languageTag,
    onAdjust,
    onCreateTransfer,
    onEdit: () =>
      openModal("travel_savings", { id: trip.id, ownerId: trip.owner.id }),
    onRetry: async () => query.refetch(),
    percent: goal ? percentOf(goal.percentBp) : 0,
    readOnly,
    today,
  };
}

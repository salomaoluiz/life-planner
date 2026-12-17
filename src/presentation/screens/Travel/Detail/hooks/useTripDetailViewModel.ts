import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";

import { useUser } from "@application/providers/user";
import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { TripHasDatedData } from "@domain/entities/errors";
import { TripCalendarState } from "@domain/entities/travel/TripCalendarEntities";
import {
  isPlannedTrip,
  Trip,
  TripIdeaBlocker,
  TripStatus,
  TripTraveler,
  TripTravelerKind,
} from "@domain/entities/travel/TripEntities";
import { TripPhase } from "@domain/entities/travel/TripReportEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import { useTranslationLocale } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import {
  dismissIdeaReference,
  isIdeaReferenceDismissed,
} from "@screens/Travel/models/ideaReferenceDismissal";
import {
  dismissSuggestion,
  isSuggestionDismissed,
} from "@screens/Travel/models/suggestionDismissal";
import {
  localToday,
  SuggestionWhen,
  suggestionWhen,
} from "@screens/Travel/models/tripDates";
import TripUIModel from "@screens/Travel/models/TripUIModel";

import type { BudgetFilter } from "./useBudgetSectionViewModel";

export interface SuggestionBanner {
  actionKey: TranslationKeys;
  messageKey: TranslationKeys;
  status: TripStatus;
  when: SuggestionWhen;
}
export interface TravelerRow {
  id: string;
  isYou: boolean;
  labelKey: TranslationKeys;
  name: string;
}

export type TripDetailConfirm = "backToIdea" | "cancel" | "delete";

export type TripDetailVM = ReturnType<typeof useTripDetailViewModel>;

export default useTripDetailViewModel;

const STATUS_CHOICES = [
  TripStatus.PLANNING,
  TripStatus.IN_PROGRESS,
  TripStatus.DONE,
  TripStatus.CANCELLED,
];

function toTravelerRow(
  traveler: TripTraveler,
  userId: string | undefined,
): TravelerRow {
  let labelKey: TranslationKeys = "travel.traveler.guest";

  if (traveler.kind === TripTravelerKind.MEMBER) {
    labelKey = "travel.traveler.member";
  } else if (traveler.formerMember) {
    labelKey = "travel.traveler.formerMember";
  }

  return {
    id: traveler.id,
    isYou: !!userId && traveler.userId === userId,
    labelKey,
    name: traveler.name,
  };
}

// FR 23: the trip header, the suggestion banner, the countdown and the travelers; the status menu, Edit and the
// overflow menu (Cancel / Reopen, Move to family, Delete).
function useTripDetailViewModel() {
  // Spec 148: the report sends the reader here with a day or a phase to filter the expenses by.
  const { add, date, id, phase } = useLocalSearchParams<{
    add?: string;
    date?: string;
    id: string;
    phase?: TripPhase;
  }>();
  const { openModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const userId = useUser().data?.profile.id;
  const ownersData = useOwners().data;
  const owners = useMemo(() => ownersData ?? [], [ownersData]);
  const today = localToday();
  const [statusOpen, setStatusOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [confirm, setConfirm] = useState<TripDetailConfirm>();
  const [dismissed, setDismissed] = useState(false);
  // Spec 164 FR 16: "Hide" on the "From the idea" card lasts on this device only.
  const [ideaReferenceHidden, setIdeaReferenceHidden] = useState(false);
  // Spec 145 FR 3: accepting "Mark as In progress" turns the travel mode on; the toast says so.
  const [isModeToastOpen, setModeToastOpen] = useState(false);
  const startedFromBanner = useRef(false);
  // Spec 146 FR 18: tapping a budget line filters the expenses below by it.
  const [budgetFilter, setBudgetFilter] = useState<BudgetFilter>();
  // Spec 147 FR 17: tapping a bar of the pace strip filters the expenses by that day.
  const [dateFilter, setDateFilter] = useState<string | undefined>(date);
  // Spec 148 FR 20: "Before the trip" / "After the trip" from the report.
  const [phaseFilter, setPhaseFilter] = useState<TripPhase | undefined>(
    phase && phase in TripPhase ? phase : undefined,
  );

  const query = useQuery<Trip>({
    cacheKey: travelKeys.trip(id),
    fetch: async () => useCases.getTripUseCase.execute({ id, today }),
  });
  const trip = query.data;
  // Spec 153 FR 17: the menu says "In your calendar" when the user already has a link (read only with the menu open).
  const calendar = useQuery<TripCalendarState>({
    cacheKey: travelKeys.calendar(id),
    enabled: moreOpen && !!trip && trip.status !== TripStatus.IDEA,
    fetch: async () => useCases.getTripCalendarFeedUseCase.execute(id),
  });
  const update = useMutation({
    cacheKey: [useCases.updateTripUseCase.uniqueName],
    fetch: useCases.updateTripUseCase.execute,
  });
  const setMode = useMutation({
    cacheKey: [useCases.setTravelModeUseCase.uniqueName],
    fetch: useCases.setTravelModeUseCase.execute,
  });
  const remove = useMutation({
    cacheKey: [useCases.deleteTripUseCase.uniqueName],
    fetch: useCases.deleteTripUseCase.execute,
  });

  const suggested = trip?.suggestedStatus;

  useEffect(() => {
    setDismissed(
      !!trip && !!suggested && isSuggestionDismissed(trip.id, suggested),
    );
  }, [trip?.id, suggested]);

  useEffect(() => {
    setIdeaReferenceHidden(
      !!trip &&
        trip.status !== TripStatus.IDEA &&
        isIdeaReferenceDismissed(trip.id),
    );
  }, [trip?.id, trip?.status]);

  useEffect(() => {
    if (update.status === "success") {
      void invalidateTravel();

      if (startedFromBanner.current) {
        startedFromBanner.current = false;
        setModeToastOpen(true);
      }
    }
  }, [update.status]);

  useEffect(() => {
    if (setMode.status === "success") {
      void invalidateTravel();
    }
  }, [setMode.status]);

  useEffect(() => {
    if (remove.status === "success") {
      void invalidateTravel();
      router.replace("/travel" as never);
    }
  }, [remove.status]);

  const model = useMemo(
    () =>
      trip ? new TripUIModel(trip, { languageTag, owners, today }) : undefined,
    [trip, languageTag, owners, today],
  );
  const canWrite = !!trip && !trip.readOnly;
  const isTraveler =
    canWrite &&
    !!userId &&
    trip.travelers.some(
      (traveler) =>
        traveler.kind === TripTravelerKind.MEMBER && traveler.userId === userId,
    );
  const addFromNotice = useRef(false);

  // Spec 157 FR 22: the "no expenses today" notice opens the expense form with the trip locked (`?add=expense`).
  useEffect(() => {
    if (add === "expense" && trip && canWrite && !addFromNotice.current) {
      addFromNotice.current = true;
      openModal("add_new_transaction", {
        ...(trip.currency ? { tripCurrency: trip.currency } : {}),
        tripId: trip.id,
        tripName: trip.name,
      });
    }
  }, [add, canWrite, openModal, trip]);
  const activeFamilies = owners.filter(
    (owner) => owner.type === OwnerType.FAMILY && !owner.archived,
  );

  function changeStatus(status: TripStatus) {
    if (!trip) {
      return;
    }
    if (status === TripStatus.CANCELLED) {
      setConfirm("cancel");

      return;
    }
    // Spec 163 FR 2: completing a trip goes through the closing screen.
    if (status === TripStatus.DONE && trip.closingAvailable) {
      router.push(`/travel/trip/${trip.id}/closing` as never);

      return;
    }
    if (status !== trip.status) {
      update.mutate({ id: trip.id, status, today });
    }
  }

  // Spec 164 FR 16: a planned trip that came from an idea shows its estimate and note as a reference.
  const showIdeaReference =
    !!trip &&
    trip.status !== TripStatus.IDEA &&
    (trip.estimate !== null || !!trip.notes) &&
    !ideaReferenceHidden;
  // Spec 164 FR 18: the 409 of "Back to idea" lists the rows that depend on the dates.
  const blockers: TripIdeaBlocker[] | undefined =
    update.error instanceof TripHasDatedData
      ? update.error.blockers
      : undefined;

  const banner: SuggestionBanner | undefined =
    trip && isPlannedTrip(trip) && suggested && canWrite && !dismissed
      ? {
          actionKey:
            suggested === TripStatus.IN_PROGRESS
              ? "travel.suggestion.startAction"
              : "travel.suggestion.finishAction",
          messageKey:
            suggested === TripStatus.IN_PROGRESS
              ? "travel.suggestion.start"
              : "travel.suggestion.finish",
          status: suggested,
          when: suggestionWhen(trip, suggested, today),
        }
      : undefined;

  return {
    banner,
    blockers,
    budgetFilter,
    calendarActive: !!calendar.data?.feed,
    canMoveToFamily:
      canWrite &&
      trip?.owner.type === OwnerType.USER &&
      activeFamilies.length > 0,
    canWrite,
    confirm,
    dateFilter,
    errorKey:
      query.error && !trip ? ("travel.detail.error" as const) : undefined,
    isLoading: query.isFetching && !trip,
    isReopen: trip?.status === TripStatus.CANCELLED,
    isWorking: update.isFetching || remove.isFetching,
    languageTag,
    // Spec 144 rule 15: the delete confirmation says how many transactions stay without a trip.
    linkedCount: trip?.linkedCount ?? 0,
    model,
    modeToastOpen: isModeToastOpen,
    moreOpen,
    // Spec 157 FR 21: the bell is for the MEMBER travelers of a trip the user can write (not an idea).
    noticesVisible: isTraveler && !model?.isIdea,
    onBack: () => router.replace("/travel" as never),
    onBackToIdeaRequest: () => setConfirm("backToIdea"),
    onBannerAccept: () => {
      if (banner && trip) {
        if (banner.status === TripStatus.DONE && trip.closingAvailable) {
          router.push(`/travel/trip/${trip.id}/closing` as never);

          return;
        }
        startedFromBanner.current = banner.status === TripStatus.IN_PROGRESS;
        update.mutate({ id: trip.id, status: banner.status, today });
      }
    },
    onBannerDismiss: () => {
      if (trip && suggested) {
        dismissSuggestion(trip.id, suggested);
        setDismissed(true);
      }
    },
    onBlockersClose: () => update.reset(),
    onBudgetFilterChange: (filter?: BudgetFilter) => setBudgetFilter(filter),
    onCalendar: () => {
      setMoreOpen(false);
      openModal("travel_calendar", { tripId: id });
    },
    onCancelRequest: () => setConfirm("cancel"),
    onConfirmBackToIdea: () => {
      // Spec 164 FR 17: the PATCH sends status IDEA without dates; the server clears them (or answers 409/422).
      if (trip) {
        update.mutate({ id: trip.id, status: TripStatus.IDEA, today });
      }
      setConfirm(undefined);
    },
    onConfirmCancel: () => {
      if (trip) {
        update.mutate({ id: trip.id, status: TripStatus.CANCELLED, today });
      }
      setConfirm(undefined);
    },
    onConfirmClose: () => setConfirm(undefined),
    onConfirmDelete: () => {
      if (trip) {
        remove.mutate(trip.id);
      }
      setConfirm(undefined);
    },
    onDateFilterChange: (date?: string) => setDateFilter(date),
    onDeleteRequest: () => setConfirm("delete"),
    onEdit: () => openModal("travel_trip_form", { id }),
    onHideIdeaReference: () => {
      if (trip) {
        dismissIdeaReference(trip.id);
        setIdeaReferenceHidden(true);
      }
    },
    onManageTravelers: () =>
      openModal("travel_trip_form", { focus: "travelers", id }),
    onModeToastHide: () => setModeToastOpen(false),
    onMoreClose: () => setMoreOpen(false),
    onMoreOpen: () => setMoreOpen(true),
    onMoveToFamily: () => openModal("travel_trip_form", { focus: "owner", id }),
    onNotices: () => openModal("travel_notices", { tripId: id }),
    onPhaseFilterChange: (value?: TripPhase) => setPhaseFilter(value),
    onPlanTrip: () => openModal("travel_plan", { id }),
    onReopen: () => {
      if (trip) {
        update.mutate({ id: trip.id, status: TripStatus.PLANNING, today });
      }
    },
    onReport: () =>
      router.replace({
        params: { id },
        pathname: "/travel/trip/[id]/report",
      } as never),
    onRetry: async () => query.refetch(),
    onStatusChoose: changeStatus,
    onStatusClose: () => setStatusOpen(false),
    onStatusOpen: () => setStatusOpen(true),
    onTravelModeToggle: (enabled: boolean) => {
      if (trip) {
        setMode.mutate({ enabled, id: trip.id });
      }
    },
    phaseFilter,
    showIdeaReference,
    statusChoices: STATUS_CHOICES,
    statusOpen,
    today,
    travelers: (trip?.travelers ?? []).map((traveler) =>
      toTravelerRow(traveler, userId),
    ),
    // Spec 145 FR 8: the switch exists for a traveler while the trip is in progress (hidden otherwise).
    travelMode: {
      enabled: trip?.travelMode.enabled ?? false,
      visible: !!trip?.travelMode.available && canWrite,
    },
  };
}

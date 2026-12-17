import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import { useUser } from "@application/providers/user";
import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { TravelerHasShares, TripRefused } from "@domain/entities/errors";
import { FamilyMemberStatus } from "@domain/entities/familyMember/FamilyMemberEnums";
import {
  Trip,
  TripEstimateMode,
  TripStatus,
  TripTravelerKind,
} from "@domain/entities/travel/TripEntities";
import { GeoStatus } from "@domain/entities/travel/TripWeatherEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import {
  BudgetMovePreview,
  CreateTripParams,
} from "@domain/repositories/travel";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import {
  coverFields,
  DEFAULT_TRIP_COLOR,
  DEFAULT_TRIP_ICON,
} from "@presentation/constants/tripCover";
import useOwners from "@presentation/hooks/useOwners";
import { useTranslationLocale } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import { activeOwners } from "@screens/Financial/models/ownerOptions";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import {
  countryName,
  suggestedCurrency,
} from "@screens/Travel/models/countries";
import {
  deriveIdeaEstimate,
  ideaEstimateHint,
  parseIdeaDuration,
} from "@screens/Travel/models/ideaModel";
import {
  DateChangePlan,
  planDateChange,
} from "@screens/Travel/models/itineraryModel";
import { localToday } from "@screens/Travel/models/tripDates";
import {
  isNewGuest,
  moveItem,
  normalizeName,
  toIsoDay,
  toTravelers,
} from "@screens/Travel/models/tripForm";

export interface DestinationDraft {
  countryCode: string;
  // Spec 158: the weather city of a stored destination (read only; the API looks it up on save).
  geoLabel?: string;
  geoStatus?: GeoStatus;
  // Spec 149: the id of a stored destination; absent on a new one.
  id?: string;
  name: string;
}

export interface MemberChip {
  label: string;
  selected: boolean;
  userId: string;
}

export type TripFormMode = "dates" | "idea";

export type TripFormVM = ReturnType<typeof useTripFormViewModel>;

export default useTripFormViewModel;

const YEAR_CHOICES = Array.from({ length: 101 }, (_, index) => 2000 + index);
const MAX_ESTIMATE_CENTS = 10_000_000_000;

// Spec 143 section 8, spec 164 FR 8, 13 and the "Nova viagem"/"Nova ideia" artboards: name, owner, dates (or
// "when"), cover, note and estimate on the left; destinations, destination currency and travelers on the right.
function useTripFormViewModel() {
  const { closeModal, openModal } = useModalNavigation();
  const params = useLocalSearchParams<{
    focus?: string;
    id?: string;
    mode?: string;
  }>();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const user = useUser().data?.profile;
  const ownersData = useOwners().data;
  const writableOwners = ownersData ? activeOwners(ownersData) : [];
  const today = localToday();
  const editingId = params.id;

  const existing = useQuery<Trip>({
    cacheKey: travelKeys.trip(editingId ?? "new"),
    enabled: !!editingId,
    fetch: async () =>
      useCases.getTripUseCase.execute({ id: editingId as string, today }),
  });

  const [loaded, setLoaded] = useState(false);
  const [mode, setMode] = useState<TripFormMode>(
    params.mode === "idea" ? "idea" : "dates",
  );
  const [name, setName] = useState("");
  const [ownerId, setOwnerId] = useState<string>();
  const [startDate, setStartDate] = useState<string>();
  const [endDate, setEndDate] = useState<string>();
  const [whenMonth, setWhenMonth] = useState<null | number>(null);
  const [whenYear, setWhenYear] = useState<null | number>(null);
  const [durationText, setDurationText] = useState("");
  const [estimateMode, setEstimateMode] = useState<TripEstimateMode>(
    TripEstimateMode.TOTAL,
  );
  const [estimateCents, setEstimateCents] = useState(0);
  const [notes, setNotes] = useState("");
  const [extrasOpen, setExtrasOpen] = useState(false);
  const [color, setColor] = useState(DEFAULT_TRIP_COLOR);
  const [icon, setIcon] = useState(DEFAULT_TRIP_ICON);
  const [destinations, setDestinations] = useState<DestinationDraft[]>([]);
  // undefined = never touched (a country may suggest one), null = BRL only, else the destination currency.
  const [currency, setCurrency] = useState<null | string>();
  const [suggestedBy, setSuggestedBy] = useState<string>();
  const [members, setMembers] = useState<string[]>([]);
  const [guests, setGuests] = useState<string[]>([]);
  const [guestText, setGuestText] = useState("");
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState<DestinationDraft>({
    countryCode: "",
    name: "",
  });
  const [iconOpen, setIconOpen] = useState(false);
  const [triedSave, setTriedSave] = useState(false);

  const trip = existing.data;
  const isEditing = !!editingId;
  const selfId = user?.id ?? "";
  const effectiveOwnerId = ownerId ?? trip?.owner.id ?? selfId;
  const ownerOption = (ownersData ?? []).find(
    (owner) => owner.id === effectiveOwnerId,
  );
  const isFamily = ownerOption?.type === OwnerType.FAMILY;

  const familyMembers = useQuery({
    cacheKey: [useCases.getFamilyMembersUseCase.uniqueName, effectiveOwnerId],
    enabled: isFamily,
    fetch: async () =>
      useCases.getFamilyMembersUseCase.execute(effectiveOwnerId),
  });
  const trimmedGuest = normalizeName(guestText);
  const guestQuery = useQuery<string[]>({
    cacheKey: travelKeys.guests(effectiveOwnerId, trimmedGuest),
    enabled: !!effectiveOwnerId && trimmedGuest !== "",
    fetch: async () =>
      useCases.getTripGuestSuggestionsUseCase.execute({
        ownerId: effectiveOwnerId,
        q: trimmedGuest,
      }),
  });
  // Spec 146 FR 6: moving a personal trip to a family removes the budget lines its categories cannot serve.
  const movingToFamily =
    !!trip && isFamily && trip.owner.id !== effectiveOwnerId && !!editingId;
  const movePreview = useQuery<BudgetMovePreview>({
    cacheKey: travelKeys.movePreview(editingId ?? "", effectiveOwnerId),
    enabled: movingToFamily,
    fetch: async () =>
      useCases.getBudgetMovePreviewUseCase.execute({
        familyId: effectiveOwnerId,
        id: editingId as string,
      }),
  });
  // Spec 150 FR 22: the items per date are read only when a save moves the dates (no extra request on open).
  const [checking, setChecking] = useState(false);
  const [plan, setPlan] = useState<DateChangePlan>({ kind: "none" });
  const [shiftTogether, setShiftTogether] = useState(true);
  const save = useMutation({
    cacheKey: [
      isEditing
        ? useCases.updateTripUseCase.uniqueName
        : useCases.createTripUseCase.uniqueName,
    ],
    fetch: async (
      payload: Parameters<typeof useCases.createTripUseCase.execute>[0] & {
        redistributeShares?: boolean;
      },
    ) =>
      isEditing
        ? useCases.updateTripUseCase.execute({
            ...payload,
            id: editingId as string,
            ownerId:
              trip && payload.ownerId !== trip.owner.id
                ? payload.ownerId
                : undefined,
            ownerType:
              trip && payload.ownerId !== trip.owner.id
                ? payload.ownerType
                : undefined,
          })
        : useCases.createTripUseCase.execute(payload),
  });

  // A new trip starts with its creator as the only traveler.
  useEffect(() => {
    if (!isEditing && selfId && members.length === 0 && !loaded) {
      setMembers([selfId]);
      setLoaded(true);
    }
  }, [isEditing, selfId, loaded, members.length]);

  // Editing: the form starts from the stored trip, once.
  useEffect(() => {
    if (!trip || loaded) {
      return;
    }

    setLoaded(true);
    setMode(trip.status === TripStatus.IDEA ? "idea" : "dates");
    setName(trip.name);
    setStartDate(trip.startDate);
    setEndDate(trip.endDate);
    setWhenMonth(trip.idea?.whenMonth ?? null);
    setWhenYear(trip.idea?.whenYear ?? null);
    setDurationText(
      trip.idea?.durationDays ? String(trip.idea.durationDays) : "",
    );
    setEstimateMode(trip.estimate?.mode ?? TripEstimateMode.TOTAL);
    setEstimateCents(trip.estimate?.amount ?? 0);
    setNotes(trip.notes ?? "");
    setColor(trip.color);
    setIcon(trip.icon);
    setDestinations(
      trip.destinations.map((item) => ({
        countryCode: item.countryCode,
        geoLabel: item.geoLabel,
        geoStatus: item.geoStatus,
        id: item.id,
        name: item.name,
      })),
    );
    // An empty currency is still open to a suggestion (FR 13); only a choice made in the form closes it.
    setCurrency(trip.currency ?? undefined);
    setMembers(
      trip.travelers
        .filter((item) => item.kind === TripTravelerKind.MEMBER && item.userId)
        .map((item) => item.userId as string),
    );
    setGuests(
      trip.travelers
        .filter((item) => item.kind === TripTravelerKind.GUEST)
        .map((item) => item.name),
    );
  }, [trip, loaded]);

  useEffect(() => {
    if (save.status === "success") {
      void invalidateTravel();
      closeModal();
    }
  }, [save.status]);

  const memberChips: MemberChip[] = isFamily
    ? (familyMembers.data ?? [])
        .filter(
          (member) =>
            member.status === FamilyMemberStatus.JOINED && !!member.userId,
        )
        .map((member) => ({
          label: member.userId === selfId ? "" : (member.name ?? member.email),
          selected: members.includes(member.userId as string),
          userId: member.userId as string,
        }))
    : [{ label: "", selected: members.includes(selfId), userId: selfId }];
  const travelerCount = members.length + guests.length;
  const isIdea = mode === "idea";
  const durationDays = parseIdeaDuration(durationText);
  const durationInvalid =
    isIdea && durationText.trim() !== "" && durationDays === null;
  const whenInvalid =
    isIdea &&
    ((whenYear === null && whenMonth !== null) ||
      (whenYear !== null &&
        (whenYear < 2000 ||
          whenYear > 2100 ||
          (whenMonth !== null && (whenMonth < 1 || whenMonth > 12)))));
  const estimateInvalid = estimateCents > MAX_ESTIMATE_CENTS;
  const notesTooLong = notes.trim().length > 1000;
  const errors = {
    destinations: destinations.length === 0,
    duration: durationInvalid,
    end: !isIdea && (!endDate || (!!startDate && endDate < startDate)),
    estimate: estimateInvalid,
    name: normalizeName(name) === "",
    notes: notesTooLong,
    start: !isIdea && !startDate,
    travelers: travelerCount === 0,
    when: whenInvalid,
  };
  const valid = !Object.values(errors).some(Boolean);
  const canMove = isEditing && trip?.owner.type === OwnerType.USER;
  const showOwner = isEditing
    ? canMove && writableOwners.length > 1
    : writableOwners.length > 1;
  const estimatePreview = deriveIdeaEstimate({
    amount: estimateCents,
    durationDays,
    mode: estimateMode,
    travelerCount: Math.max(travelerCount, 1),
  });
  const estimateHint = ideaEstimateHint(
    estimatePreview,
    travelerCount,
    durationDays,
    languageTag,
  );

  function onOwnerChange(id: string) {
    setOwnerId(id);
    // The travelers follow the owner: the creator stays, the others of the old owner leave.
    setMembers((current) => (current.includes(selfId) ? [selfId] : []));
  }

  function onStartChange(date?: Date) {
    if (!date) {
      return;
    }

    const day = toIsoDay(date);

    setStartDate(day);
    if (!endDate || endDate < day) {
      setEndDate(day);
    }
  }

  function onWhenYearChange(value: string) {
    const next = value === "" ? null : Number(value);

    setWhenYear(next);
    if (next === null) {
      setWhenMonth(null);
    }
  }

  function onWhenMonthChange(value: string) {
    setWhenMonth(value === "" ? null : Number(value));
  }

  function onDurationChange(value: string) {
    setDurationText(value.replace(/\D/g, "").slice(0, 3));
  }

  function onModeChange(value: string) {
    setMode(value === "idea" ? "idea" : "dates");
  }

  function onEstimateModeChange(value: string) {
    setEstimateMode(
      value === TripEstimateMode.PER_PERSON
        ? TripEstimateMode.PER_PERSON
        : TripEstimateMode.TOTAL,
    );
  }

  function onEstimateAmountChange(cents: number) {
    setEstimateCents(Math.max(0, Math.floor(cents)));
  }

  function onAddDestination() {
    const place = normalizeName(draft.name);

    if (!place || !draft.countryCode) {
      return;
    }

    setDestinations((current) => [
      ...current,
      { countryCode: draft.countryCode, name: place },
    ]);
    // FR 13: a country suggests the currency only while it is still empty and never overwrites a choice.
    const suggestion = suggestedCurrency(draft.countryCode);

    if (currency === undefined && suggestion) {
      setCurrency(suggestion);
      setSuggestedBy(draft.countryCode);
    }

    // The country stays as the default of the next place (a tour in one country is the common case); it can be changed.
    setDraft({ countryCode: draft.countryCode, name: "" });
    setAdding(false);
  }

  function onAddGuest(text: string = guestText) {
    const guest = normalizeName(text);

    if (isNewGuest(guest, guests)) {
      setGuests((current) => [...current, guest]);
    }

    setGuestText("");
  }

  function payload(shiftItinerary?: boolean): CreateTripParams {
    const trimmed = notes.trim();
    const estimate =
      estimateCents > 0 ? { amount: estimateCents, mode: estimateMode } : null;

    if (isIdea) {
      return {
        ...coverFields(color, icon),
        currency: currency ?? null,
        destinations: destinations.map((item) => ({
          countryCode: item.countryCode,
          ...(item.id ? { id: item.id } : {}),
          name: item.name,
        })),
        durationDays,
        estimate,
        name: normalizeName(name),
        notes: trimmed === "" ? null : trimmed,
        ownerId: effectiveOwnerId,
        ownerType: isFamily ? OwnerType.FAMILY : OwnerType.USER,
        status: TripStatus.IDEA,
        today,
        travelers: toTravelers(members, guests),
        whenMonth: whenYear === null ? null : whenMonth,
        whenYear,
      };
    }

    const fields: CreateTripParams = {
      ...coverFields(color, icon),
      currency: currency ?? null,
      destinations: destinations.map((item) => ({
        countryCode: item.countryCode,
        ...(item.id ? { id: item.id } : {}),
        name: item.name,
      })),
      endDate: endDate as string,
      name: normalizeName(name),
      ownerId: effectiveOwnerId,
      ownerType: isFamily ? OwnerType.FAMILY : OwnerType.USER,
      ...(shiftItinerary ? { shiftItinerary } : {}),
      startDate: startDate as string,
      today,
      travelers: toTravelers(members, guests),
    };

    // Spec 164 FR 8: estimate and note are trip fields in the date mode too; omitted when untouched on create.
    if (estimate) {
      fields.estimate = estimate;
    } else if (isEditing && trip?.estimate) {
      fields.estimate = null;
    }
    if (trimmed !== "") {
      fields.notes = trimmed;
    } else if (isEditing && trip?.notes !== null && trip?.notes !== undefined) {
      fields.notes = null;
    }

    return fields;
  }

  function onSave() {
    setTriedSave(true);
    if (!valid || save.isFetching || checking) {
      return;
    }

    const datesMoved =
      !isIdea &&
      isEditing &&
      !!trip &&
      (trip.startDate !== startDate || trip.endDate !== endDate);

    if (!datesMoved || !trip) {
      save.mutate(payload());

      return;
    }

    setChecking(true);
    useCases.getItinerarySummaryUseCase
      .execute({ id: editingId as string, today })
      .then((summary) => {
        const changed = planDateChange(
          {
            endDate: trip.endDate ?? "",
            startDate: trip.startDate ?? "",
          },
          { endDate: endDate as string, startDate: startDate as string },
          summary.dayCounts,
        );

        if (changed.kind === "none") {
          save.mutate(payload());
        } else {
          setShiftTogether(true);
          setPlan(changed);
        }
      })
      // The itinerary could not be read: the dates are saved as they are (nothing moves without the flag).
      .catch(() => save.mutate(payload()))
      .finally(() => setChecking(false));
  }

  function onPlanConfirm() {
    const together = plan.kind === "shift" && shiftTogether;

    setPlan({ kind: "none" });
    save.mutate(payload(together));
  }

  const failure = save.error;
  // Spec 159 FR 27: the travelers being removed are in the split; the dialog asks to redistribute and resends.
  const sharesConflict =
    failure instanceof TravelerHasShares ? failure.travelers : undefined;
  let failureKey: TranslationKeys | undefined;

  if (failure && !sharesConflict) {
    failureKey =
      failure instanceof TripRefused
        ? (`travel.errors.${failure.tripCode}` as TranslationKeys)
        : "travel.errors.generic";
  }

  return {
    adding,
    // Spec 144: moving a personal trip to a family shows its linked personal expenses to the members.
    budgetLinesRemoved: movingToFamily
      ? (movePreview.data?.budgetLinesRemoved ?? 0)
      : 0,
    coverColor: color,
    currency: currency === undefined ? null : currency,
    currencyHint: suggestedBy
      ? { country: countryName(suggestedBy, languageTag) }
      : undefined,
    destinations,
    draft,
    durationText,
    endDate,
    errors,
    estimateCents,
    estimateHint,
    estimateMode,
    extrasOpen,
    failureKey,
    focus: params.focus,
    guests,
    guestSuggestions: (guestQuery.data ?? []).filter((item) =>
      isNewGuest(item, guests),
    ),
    guestText,
    icon,
    iconOpen,
    isEditing,
    isIdea,
    isLoading: isEditing && !trip && existing.isFetching,
    isNotFound: isEditing && !trip && !!existing.error,
    isSaving: save.isFetching || checking,
    languageTag,
    memberChips,
    mode,
    movingWithLinks:
      !!trip &&
      canMove &&
      effectiveOwnerId !== trip.owner.id &&
      (trip.linkedCount ?? 0) > 0,
    name,
    notes,
    onAddDestination,
    onAddGuest,
    onChangeCity: (destinationId: string) =>
      openModal("travel_destination_city", {
        destinationId,
        tripId: editingId as string,
      }),
    onClose: closeModal,
    onColorChange: setColor,
    onCurrencyChange: (value: string) => {
      setCurrency(value === "" ? null : value);
      setSuggestedBy(undefined);
    },
    onDestinationMove: (index: number, direction: -1 | 1) =>
      setDestinations((current) => moveItem(current, index, direction)),
    onDestinationRemove: (index: number) =>
      setDestinations((current) => current.filter((_, i) => i !== index)),
    onDraftChange: (next: Partial<DestinationDraft>) =>
      setDraft((current) => ({ ...current, ...next })),
    onDurationChange,
    onEndChange: (date?: Date) => date && setEndDate(toIsoDay(date)),
    onEstimateAmountChange,
    onEstimateModeChange,
    onExtrasToggle: () => setExtrasOpen((current) => !current),
    onGuestRemove: (guest: string) =>
      setGuests((current) => current.filter((item) => item !== guest)),
    onGuestTextChange: setGuestText,
    onIconClose: () => setIconOpen(false),
    onIconOpen: () => setIconOpen(true),
    onIconSelect: setIcon,
    onMemberToggle: (userId: string) =>
      setMembers((current) =>
        current.includes(userId)
          ? current.filter((item) => item !== userId)
          : [...current, userId],
      ),
    onModeChange,
    onNameChange: setName,
    onNotesChange: setNotes,
    onOwnerChange,
    onPlanCancel: () => setPlan({ kind: "none" }),
    onPlanConfirm,
    onSave,
    onSettlementsOpen: () => {
      save.reset();
      closeModal();
      router.push({
        params: { id: editingId, tab: "settlements" },
        pathname: "/travel/trip/[id]/split",
      } as never);
    },
    onSharesCancel: () => save.reset(),
    onSharesConfirm: () =>
      save.mutate({ ...payload(), redistributeShares: true }),
    onShiftChoice: (value: string) => setShiftTogether(value === "together"),
    onStartChange,
    onToggleAdding: () => setAdding((current) => !current),
    onWhenMonthChange,
    onWhenYearChange,
    ownerId: effectiveOwnerId,
    ownerOptions: writableOwners.map((owner) => ({
      id: owner.id,
      isUser: owner.type === OwnerType.USER,
      name: owner.name,
    })),
    plan,
    savingsSourcesRemoved: movingToFamily
      ? (movePreview.data?.savingsSourcesRemoved ?? 0)
      : 0,
    savingsTransferUnlinked: movingToFamily
      ? movePreview.data?.savingsTransferUnlinked === true
      : false,
    selfId,
    // Spec 160 FR 28: a traveler on a settlement can only be removed after those are deleted.
    settlementBlocked: !!sharesConflict?.some(
      (item) => item.settlementCount > 0,
    ),
    sharesConflict,
    shiftTogether,
    showModeChoice: !isEditing,
    showOwner,
    startDate,
    triedSave,
    valid,
    whenMonth,
    whenYear,
    yearChoices: YEAR_CHOICES,
  };
}

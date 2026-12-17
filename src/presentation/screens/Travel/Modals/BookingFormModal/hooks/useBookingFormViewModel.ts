import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Platform } from "react-native";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { TripRefused } from "@domain/entities/errors";
import {
  BookingDetail,
  BookingKind,
  BookingStatus,
} from "@domain/entities/travel/TripBookingEntities";
import { Trip } from "@domain/entities/travel/TripEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import { type PickedAttachment, pickFiles } from "@infrastructure/files";
import { useTranslationLocale } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import { checkFile, formatBytes } from "@screens/Travel/models/attachmentFiles";
import {
  areDatesValid,
  itineraryEvents,
  kindFields,
  normalizeTime,
  suggestTitle,
} from "@screens/Travel/models/bookingModel";
import { setPendingAttachments } from "@screens/Travel/models/pendingAttachments";
import { localToday } from "@screens/Travel/models/tripDates";
import { toIsoDay } from "@screens/Travel/models/tripForm";

export type BookingFormVM = ReturnType<typeof useBookingFormViewModel>;

export default useBookingFormViewModel;

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const URL_RE = /^https?:\/\/\S+$/i;
const NO_DESTINATION = "none";
// The limits of the API (15 MB, 10 per booking); the detail checks again with the real ones.
const MAX_BYTES = 15 * 1024 * 1024;
const MAX_FILES = 10;
const ERROR_CODES = new Set([
  "BOOKING_CURRENCY_INVALID",
  "BOOKING_DATES_INVALID",
  "BOOKING_DESTINATION_INVALID",
  "BOOKING_TRAVELERS_INVALID",
  "BOOKING_TRIP_LIMIT",
  "BOOKING_URL_INVALID",
]);

// Spec 151 section 8: type tabs (fixed when editing), the fields of the type, status, total and currency (BRL or the
// trip currency), destination, address, link, phone, covered travelers and a note, with the live "In the itinerary" hint.
function useBookingFormViewModel() {
  const params = useLocalSearchParams<{
    bookingId?: string;
    code?: string;
    from?: string;
    kind?: string;
    startDate?: string;
    supplier?: string;
    to?: string;
    tripId: string;
  }>();
  const { bookingId, tripId } = params;
  const { closeModal, openModal, replaceModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const [files, setFiles] = useState<PickedAttachment[]>([]);
  const [fileNotice, setFileNotice] = useState<TranslationKeys>();
  const today = localToday();
  const isEditing = !!bookingId;
  const [ready, setReady] = useState(false);
  const [kind, setKind] = useState<BookingKind>(
    params.kind && params.kind in BookingKind
      ? (params.kind as BookingKind)
      : BookingKind.LODGING,
  );
  const [status, setStatus] = useState(BookingStatus.CONFIRMED);
  const [title, setTitle] = useState("");
  const [titleTouched, setTitleTouched] = useState(false);
  const [supplier, setSupplier] = useState(params.supplier ?? "");
  const [code, setCode] = useState(params.code ?? "");
  const [flightNumber, setFlightNumber] = useState("");
  const [from, setFrom] = useState(params.from ?? "");
  const [to, setTo] = useState(params.to ?? "");
  const [startDate, setStartDate] = useState(params.startDate ?? "");
  const [startTime, setStartTime] = useState("");
  const [endDate, setEndDate] = useState("");
  const [endTime, setEndTime] = useState("");
  const [amount, setAmount] = useState(0);
  const [currency, setCurrency] = useState("BRL");
  const [payAtProperty, setPayAtProperty] = useState(false);
  const [destinationId, setDestinationId] = useState(NO_DESTINATION);
  const [address, setAddress] = useState("");
  const [url, setUrl] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [travelerIds, setTravelerIds] = useState<string[]>([]);
  const [allTravelers, setAllTravelers] = useState(true);
  const [attempted, setAttempted] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const tripQuery = useQuery<Trip>({
    cacheKey: travelKeys.trip(tripId),
    fetch: async () => useCases.getTripUseCase.execute({ id: tripId, today }),
  });
  const bookingQuery = useQuery<BookingDetail>({
    cacheKey: travelKeys.booking(bookingId ?? ""),
    enabled: isEditing,
    fetch: async () => useCases.getTripBookingUseCase.execute(bookingId ?? ""),
  });
  const create = useMutation({
    cacheKey: [useCases.createTripBookingUseCase.uniqueName],
    fetch: useCases.createTripBookingUseCase.execute,
  });
  const update = useMutation({
    cacheKey: [useCases.updateTripBookingUseCase.uniqueName],
    fetch: useCases.updateTripBookingUseCase.execute,
  });
  const remove = useMutation({
    cacheKey: [useCases.deleteTripBookingUseCase.uniqueName],
    fetch: useCases.deleteTripBookingUseCase.execute,
  });
  const trip = tripQuery.data;
  const editing = bookingQuery.data?.item;
  const fields = kindFields(kind);

  useEffect(() => {
    if (ready || !trip) {
      return;
    }
    if (isEditing) {
      if (!editing) {
        return;
      }

      setKind(editing.kind);
      setStatus(editing.status);
      setTitle(editing.title);
      setTitleTouched(true);
      setSupplier(editing.supplier ?? "");
      setCode(editing.confirmationCode ?? "");
      setFlightNumber(editing.flightNumber ?? "");
      setFrom(editing.from ?? "");
      setTo(editing.to ?? "");
      setStartDate(editing.start.date);
      setStartTime(editing.start.time ?? "");
      setEndDate(editing.end?.date ?? "");
      setEndTime(editing.end?.time ?? "");
      setAmount(editing.total?.amount ?? 0);
      setCurrency(editing.total?.currency ?? trip.currency ?? "BRL");
      setPayAtProperty(editing.payAtProperty);
      setDestinationId(editing.destinationId ?? NO_DESTINATION);
      setAddress(editing.address ?? "");
      setUrl(editing.url ?? "");
      setPhone(editing.phone ?? "");
      setNotes(editing.notes ?? "");
      setAllTravelers(editing.travelers.all);
      setTravelerIds(editing.travelers.all ? [] : editing.travelers.ids);
    } else {
      setStartDate((current) => current || (trip.startDate ?? ""));
      setCurrency("BRL");
    }

    setReady(true);
  }, [ready, trip, isEditing, editing]);

  useEffect(() => {
    if (
      create.status === "success" ||
      update.status === "success" ||
      remove.status === "success"
    ) {
      void invalidateTravel();

      // Spec 152 FR 14: the files picked in the form go out from the detail that opens after saving.
      if (create.status === "success" && create.data && files.length > 0) {
        setPendingAttachments(create.data.id, files);
        replaceModal("travel_booking", { bookingId: create.data.id, tripId });

        return;
      }

      closeModal();
    }
  }, [create.status, update.status, remove.status]);

  const suggested = suggestTitle({
    flightNumber: flightNumber || undefined,
    from: from || undefined,
    kind,
    supplier: supplier || undefined,
    to: to || undefined,
  });
  const shownTitle = titleTouched ? title : suggested;
  const startOk = !!startDate && (!startTime || TIME.test(startTime));
  const endTimeOk = !endTime || (TIME.test(endTime) && !!endDate);
  const datesOk =
    startOk &&
    endTimeOk &&
    areDatesValid(
      kind,
      { date: startDate, time: startTime || undefined },
      endDate ? { date: endDate, time: endTime || undefined } : undefined,
    );
  const urlOk = !url || URL_RE.test(url);
  const titleMissing = !shownTitle.trim();
  const invalid = titleMissing || !datesOk || !urlOk || !startDate;
  const failure = create.error ?? update.error ?? remove.error;
  let failureKey: TranslationKeys | undefined;

  if (failure) {
    failureKey =
      failure instanceof TripRefused && ERROR_CODES.has(failure.tripCode)
        ? (`travel.booking.errors.${failure.tripCode}` as TranslationKeys)
        : "travel.booking.errors.generic";
  }

  const hint = useMemo(() => {
    if (!trip || !trip.startDate || !trip.endDate) {
      return undefined;
    }
    if (kind === BookingKind.INSURANCE) {
      return { kind: "none" as const };
    }

    const tripStart = trip.startDate;

    const events = itineraryEvents(
      {
        end: endDate
          ? { date: endDate, time: endTime || undefined }
          : undefined,
        kind,
        start: { date: startDate, time: startTime || undefined },
        status,
      },
      trip.startDate,
      trip.endDate,
    );

    return events.length === 0
      ? { kind: "outside" as const }
      : {
          events: events.map((event) => ({
            label: event.label,
            number:
              Math.round(
                (Date.parse(event.date) - Date.parse(tripStart)) / 86_400_000,
              ) + 1,
            time: event.time,
          })),
          kind: "events" as const,
        };
  }, [trip, kind, startDate, startTime, endDate, endTime, status]);

  function onSave() {
    setAttempted(true);

    if (invalid) {
      return;
    }

    const body = {
      address: address.trim() || null,
      confirmationCode: code.trim() || null,
      destinationId: destinationId === NO_DESTINATION ? null : destinationId,
      end:
        fields.hasEnd && endDate
          ? { date: endDate, time: fields.hasTimes ? endTime || null : null }
          : null,
      ...(fields.hasFlightNumber
        ? { flightNumber: flightNumber.trim() || null }
        : {}),
      ...(fields.hasPlaces
        ? { from: from.trim() || null, to: to.trim() || null }
        : {}),
      notes: notes.trim() || null,
      payAtProperty,
      phone: phone.trim() || null,
      start: {
        date: startDate,
        time: fields.hasTimes ? startTime || null : null,
      },
      status,
      supplier: supplier.trim() || null,
      title: shownTitle.trim(),
      total: amount > 0 ? { amount, currency } : null,
      travelers:
        allTravelers || travelerIds.length === 0
          ? { all: true as const }
          : { all: false as const, ids: travelerIds },
      url: url.trim() || null,
    };

    if (isEditing) {
      update.mutate({ ...body, id: bookingId });

      return;
    }

    create.mutate({ ...body, kind, tripId });
  }

  async function onPickFiles() {
    const result = await pickFiles();

    if (result.status !== "ok") {
      return;
    }

    const accepted: PickedAttachment[] = [];
    let notice: TranslationKeys | undefined;

    for (const file of result.files) {
      const refusal = checkFile(file, {
        isWeb: Platform.OS === "web",
        languageTag,
        maxBytes: MAX_BYTES,
      });

      if (refusal) {
        notice = refusal.key;
      } else if (files.length + accepted.length < MAX_FILES) {
        accepted.push(file);
      } else {
        notice = "travel.attachments.error.limit";
      }
    }

    setFileNotice(notice);
    setFiles((current) => [...current, ...accepted]);
  }

  function toggleTraveler(id: string) {
    setAllTravelers(false);
    setTravelerIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }

  return {
    address,
    allTravelers,
    amount,
    attempted,
    code,
    confirmingDelete,
    currency,
    currencyOptions: trip?.currency ? ["BRL", trip.currency] : [],
    datesError: attempted && !datesOk,
    destinationId,
    destinations: trip?.destinations ?? [],
    endDate,
    endTime,
    failureKey,
    fields,
    fileNotice,
    files: files.map((file) => ({
      name: file.name,
      size: formatBytes(file.size, languageTag),
    })),
    flightNumber,
    from,
    hint,
    isEditing,
    isLoading: !ready,
    isRemoving: remove.status === "pending",
    isSaving: create.status === "pending" || update.status === "pending",
    kind,
    languageTag,
    notes,
    notFound:
      isEditing && !editing && !bookingQuery.isFetching && !!bookingQuery.error,
    onAddressChange: setAddress,
    onAllTravelers: () => {
      setAllTravelers(true);
      setTravelerIds([]);
    },
    onAmountChange: setAmount,
    onClose: closeModal,
    onCodeChange: setCode,
    onCurrencyChange: setCurrency,
    onDeleteCancel: () => setConfirmingDelete(false),
    onDeleteConfirm: () => bookingId && remove.mutate(bookingId),
    onDeleteRequest: () => setConfirmingDelete(true),
    onDestinationChange: setDestinationId,
    onEndDateChange: (date?: Date) => setEndDate(date ? toIsoDay(date) : ""),
    onEndTimeChange: (value: string) => setEndTime(normalizeTime(value)),
    onFlightNumberChange: setFlightNumber,
    onFromChange: setFrom,
    onKindChange: (value: BookingKind) => setKind(value),
    onNotesChange: setNotes,
    onPayAtPropertyChange: setPayAtProperty,
    onPhoneChange: setPhone,
    onPickFiles: () => void onPickFiles(),
    onRemoveFile: (index: number) =>
      setFiles((current) =>
        current.filter((_, position) => position !== index),
      ),
    onReturn: () =>
      editing
        ? openModal("travel_booking_form", {
            code: editing.confirmationCode ?? "",
            from: editing.to ?? "",
            kind: BookingKind.FLIGHT,
            startDate: trip?.endDate ?? "",
            supplier: editing.supplier ?? "",
            to: editing.from ?? "",
            tripId,
          })
        : undefined,
    onSave,
    onStartDateChange: (date?: Date) => {
      if (!date) {
        return;
      }

      const day = toIsoDay(date);

      setStartDate(day);
      if (endDate && endDate < day) {
        setEndDate(day);
      }
    },
    onStartTimeChange: (value: string) => setStartTime(normalizeTime(value)),
    onStatusChange: (value: BookingStatus) => setStatus(value),
    onSupplierChange: setSupplier,
    onTitleChange: (value: string) => {
      setTitleTouched(true);
      setTitle(value);
    },
    onToChange: setTo,
    onToggleTraveler: toggleTraveler,
    onUrlChange: setUrl,
    payAtProperty,
    phone,
    showErrors: attempted,
    startDate,
    startTime,
    status,
    supplier,
    title: shownTitle,
    titleMissing: attempted && titleMissing,
    to,
    travelerIds,
    travelers: trip?.travelers ?? [],
    trip,
    tripName: trip?.name ?? "",
    url,
    urlError: attempted && !urlOk,
  };
}

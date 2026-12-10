import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Linking, Platform } from "react-native";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import {
  BookingDetail,
  BookingKind,
  BookingPayment,
  BookingStatus,
} from "@domain/entities/travel/TripBookingEntities";
import { Trip } from "@domain/entities/travel/TripEntities";
import { copyText } from "@infrastructure/clipboard";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import { saveIcsFile } from "@infrastructure/fileSave";
import { useTranslationLocale } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import useBookingAttachments from "@screens/Travel/hooks/useBookingAttachments";
import { localToday } from "@screens/Travel/models/tripDates";

export type BookingVM = ReturnType<typeof useBookingViewModel>;

export default useBookingViewModel;

// Spec 151 FR 22: the detail of a booking with its payments; cancel / reactivate, delete, unlink, "Record payment" and
// "Link existing". Paid and Left to pay come from the API (the linked transactions only).
function useBookingViewModel() {
  const { bookingId, tripId } = useLocalSearchParams<{
    bookingId: string;
    tripId: string;
  }>();
  const { closeModal, replaceModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const today = localToday();
  const [copied, setCopied] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [pendingUnlink, setPendingUnlink] = useState<BookingPayment>();

  const tripQuery = useQuery<Trip>({
    cacheKey: travelKeys.trip(tripId),
    fetch: async () => useCases.getTripUseCase.execute({ id: tripId, today }),
  });
  const query = useQuery<BookingDetail>({
    cacheKey: travelKeys.booking(bookingId),
    fetch: async () => useCases.getTripBookingUseCase.execute(bookingId),
  });
  const update = useMutation({
    cacheKey: [useCases.updateTripBookingUseCase.uniqueName],
    fetch: useCases.updateTripBookingUseCase.execute,
  });
  const remove = useMutation({
    cacheKey: [useCases.deleteTripBookingUseCase.uniqueName],
    fetch: useCases.deleteTripBookingUseCase.execute,
  });
  const unlink = useMutation({
    cacheKey: [useCases.unlinkBookingRowUseCase.uniqueName],
    fetch: useCases.unlinkBookingRowUseCase.execute,
  });

  const downloadCalendar = useMutation({
    cacheKey: [useCases.downloadBookingCalendarUseCase.uniqueName],
    fetch: useCases.downloadBookingCalendarUseCase.execute,
  });

  useEffect(() => {
    if (downloadCalendar.status === "success" && downloadCalendar.data) {
      void saveIcsFile({
        name: downloadCalendar.data.filename,
        text: downloadCalendar.data.text,
      });
    }
  }, [downloadCalendar.status]);

  useEffect(() => {
    if (update.status === "success" || unlink.status === "success") {
      setPendingUnlink(undefined);
      void invalidateTravel();
    }
  }, [update.status, unlink.status]);

  useEffect(() => {
    if (remove.status === "success") {
      void invalidateTravel();
      closeModal();
    }
  }, [remove.status]);

  const detail = query.data;
  const booking = detail?.item;
  const trip = tripQuery.data;
  const canWrite = !!detail?.canWrite && trip?.readOnly !== true;
  const destination = trip?.destinations.find(
    (item) => item.id === booking?.destinationId,
  );

  const attachments = useBookingAttachments({ bookingId, canWrite, tripId });

  function onOpenMaps() {
    if (!booking) {
      return;
    }

    const text = [booking.title, booking.address, destination?.name]
      .filter(Boolean)
      .join(" ");

    void Linking.openURL(
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(text)}`,
    );
  }

  return {
    attachments,
    booking,
    // Spec 153 FR 19: an insurance or a cancelled booking has no calendar event.
    calendarBusy: downloadCalendar.status === "pending",
    canCalendar:
      !!booking &&
      booking.kind !== BookingKind.INSURANCE &&
      booking.status !== BookingStatus.CANCELLED,
    canWrite,
    confirmingDelete,
    copied,
    destinationName: destination?.name,
    errorKey:
      query.error && !detail ? ("travel.bookings.error" as const) : undefined,
    isLoading: query.isFetching && !detail,
    isPhone: Platform.OS !== "web",
    isRemoving: remove.status === "pending",
    isUnlinking: unlink.status === "pending",
    isWorking: update.status === "pending",
    languageTag,
    onCalendar: () =>
      downloadCalendar.mutate({
        id: bookingId,
        locale: languageTag === "en-US" ? "en-US" : "pt-BR",
      }),
    onCall: () =>
      booking?.phone && void Linking.openURL(`tel:${booking.phone}`),
    onClose: closeModal,
    onCopied: () => setCopied(false),
    onCopy: async () => {
      if (booking?.confirmationCode) {
        await copyText(booking.confirmationCode);
        setCopied(true);
      }
    },
    onDeleteCancel: () => setConfirmingDelete(false),
    onDeleteConfirm: () => remove.mutate(bookingId),
    onDeleteRequest: () => setConfirmingDelete(true),
    onEdit: () => replaceModal("travel_booking_form", { bookingId, tripId }),
    onLinkExisting: () =>
      replaceModal("travel_booking_link", { bookingId, tripId }),
    onOpenLink: () => booking?.url && void Linking.openURL(booking.url),
    onOpenMaps,
    onRecordPayment: () =>
      replaceModal("add_new_transaction", {
        bookingTitle: booking?.title ?? "",
        ...(booking &&
        (booking.total?.currency ?? "BRL") === "BRL" &&
        (booking.payments.leftToPay ?? 0) > 0
          ? { bookingValue: String(booking.payments.leftToPay) }
          : {}),
        tripBookingId: bookingId,
        ...(trip?.currency ? { tripCurrency: trip.currency } : {}),
        tripId,
        tripName: trip?.name ?? "",
      }),
    onRetry: () => void query.refetch(),
    onReturn: () =>
      booking &&
      replaceModal("travel_booking_form", {
        code: booking.confirmationCode ?? "",
        from: booking.to ?? "",
        kind: booking.kind,
        startDate: trip?.endDate ?? "",
        supplier: booking.supplier ?? "",
        to: booking.from ?? "",
        tripId,
      }),
    onToggleCancel: () =>
      booking &&
      update.mutate({
        id: bookingId,
        status:
          booking.status === BookingStatus.CANCELLED
            ? BookingStatus.CONFIRMED
            : BookingStatus.CANCELLED,
      }),
    onUnlinkCancel: () => setPendingUnlink(undefined),
    onUnlinkConfirm: () =>
      pendingUnlink &&
      unlink.mutate({
        groupId: pendingUnlink.groupId,
        groupType: pendingUnlink.groupType,
        id: bookingId,
      }),
    onUnlinkRequest: (payment: BookingPayment) => setPendingUnlink(payment),
    payments: detail?.payments ?? [],
    pendingUnlink,
    trip,
    tripId,
  };
}

import { useState } from "react";

import { useCases } from "@application/useCases";
import { BookingAttachment } from "@domain/entities/travel/TripAttachmentEntities";
import { openFileUrl } from "@infrastructure/files";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

export type AttachmentOpenerVM = ReturnType<typeof useAttachmentOpener>;

export default useAttachmentOpener;

// Spec 152 FR 24 ("Abrir anexo" in "Itinerary today"): one attachment opens straight away (the viewer for an image, the
// browser or system viewer for a PDF); more open a list by name. The list is read on demand, in one request.
function useAttachmentOpener(bookingId: string, tripId: string) {
  const { openModal } = useModalNavigation();
  const [items, setItems] = useState<BookingAttachment[]>();
  const [failed, setFailed] = useState(false);

  async function openOne(item: BookingAttachment) {
    setItems(undefined);

    if (item.extension !== "pdf") {
      openModal("travel_attachment_viewer", {
        bookingId,
        id: item.id,
        tripId,
      });

      return;
    }

    const link = await useCases.linkBookingAttachmentUseCase.execute({
      disposition: "inline",
      id: item.id,
    });

    await openFileUrl(link.url);
  }

  async function onPress() {
    setFailed(false);

    try {
      const { items: list } =
        await useCases.getBookingAttachmentsUseCase.execute(bookingId);

      if (list.length === 1) {
        await openOne(list[0]);
      } else {
        setItems(list);
      }
    } catch {
      setFailed(true);
    }
  }

  return {
    failed,
    items,
    onClose: () => setItems(undefined),
    onPick: (item: BookingAttachment) => {
      setFailed(false);
      void openOne(item).catch(() => setFailed(true));
    },
    onPress: () => void onPress(),
  };
}

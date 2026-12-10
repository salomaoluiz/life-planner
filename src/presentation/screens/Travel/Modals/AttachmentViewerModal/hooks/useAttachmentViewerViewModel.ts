import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Platform } from "react-native";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import {
  BookingAttachment,
  BookingAttachments,
} from "@domain/entities/travel/TripAttachmentEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import {
  absoluteUrl,
  downloadInBrowser,
  openFileUrl,
  shareFileUrl,
} from "@infrastructure/files";
import { useTranslationLocale } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import { formatBytes } from "@screens/Travel/models/attachmentFiles";

export type AttachmentViewerVM = ReturnType<
  typeof useAttachmentViewerViewModel
>;

export default useAttachmentViewerViewModel;

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.25;

// Spec 152 FR 17/19: the booking's attachments in order, zoom 50-300%, rename with the extension fixed, download (web),
// share (device) and delete. The full image comes through a signed link of 5 minutes.
function useAttachmentViewerViewModel() {
  const { bookingId, from, id, rename, tripId } = useLocalSearchParams<{
    bookingId: string;
    from?: string;
    id: string;
    rename?: string;
    tripId: string;
  }>();
  const { closeModal, replaceModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const [currentId, setCurrentId] = useState(id);
  const [zoom, setZoom] = useState(1);
  const [renaming, setRenaming] = useState(rename === "1");
  const [draft, setDraft] = useState("");
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [failed, setFailed] = useState(false);

  // Modals replace each other: opened from the booking, the viewer goes back to the booking instead of the screen.
  function leave() {
    if (from === "booking") {
      replaceModal("travel_booking", { bookingId, tripId });
    } else {
      closeModal();
    }
  }

  const query = useQuery<BookingAttachments>({
    cacheKey: travelKeys.attachments(bookingId),
    fetch: async () => useCases.getBookingAttachmentsUseCase.execute(bookingId),
  });
  const items = query.data?.items ?? [];
  const index = Math.max(
    0,
    items.findIndex((item) => item.id === currentId),
  );
  const current: BookingAttachment | undefined = items[index];
  const canWrite = query.data?.canWrite === true;

  const link = useQuery<{ expiresAt: string; url: string }>({
    cacheKey: [...travelKeys.attachments(bookingId), "link", current?.id ?? ""],
    enabled: !!current && current.extension !== "pdf",
    fetch: async () =>
      useCases.linkBookingAttachmentUseCase.execute({
        disposition: "inline",
        id: current?.id ?? "",
      }),
    staleTime: 4 * 60 * 1000,
  });
  const save = useMutation({
    cacheKey: [useCases.renameBookingAttachmentUseCase.uniqueName],
    fetch: useCases.renameBookingAttachmentUseCase.execute,
  });
  const remove = useMutation({
    cacheKey: [useCases.deleteBookingAttachmentUseCase.uniqueName],
    fetch: useCases.deleteBookingAttachmentUseCase.execute,
  });

  useEffect(() => {
    if (renaming && current) {
      setDraft(current.name);
    }
  }, [renaming, current?.id]);

  useEffect(() => {
    if (save.status === "success") {
      setRenaming(false);
      void invalidateTravel();
    }
  }, [save.status]);

  useEffect(() => {
    if (remove.status === "success") {
      setConfirmingDelete(false);
      void invalidateTravel();
      leave();
    }
  }, [remove.status]);

  function go(step: -1 | 1) {
    const next = items[index + step];

    if (next) {
      setCurrentId(next.id);
      setZoom(1);
      setRenaming(false);
    }
  }

  async function withLink(
    disposition: "attachment" | "inline",
    action: (url: string) => Promise<void> | void,
  ) {
    if (!current) {
      return;
    }

    try {
      const signed = await useCases.linkBookingAttachmentUseCase.execute({
        disposition,
        id: current.id,
      });

      await action(signed.url);
    } catch {
      setFailed(true);
    }
  }

  const name = current ? `${current.name}.${current.extension}` : "";

  return {
    attachment: current,
    canWrite,
    confirmingDelete,
    draft,
    errorKey:
      (query.error && !query.data) || failed
        ? ("travel.viewer.error" as const)
        : undefined,
    imageUrl: link.data ? absoluteUrl(link.data.url) : undefined,
    index,
    isDevice: Platform.OS !== "web",
    isRemoving: remove.status === "pending",
    isSaving: save.status === "pending",
    languageTag,
    meta: current
      ? {
          date: new Intl.DateTimeFormat(languageTag, {
            dateStyle: "medium",
          }).format(new Date(current.createdAt)),
          name: current.uploadedBy?.name,
          size: formatBytes(current.sizeBytes, languageTag),
        }
      : undefined,
    onClose: leave,
    onDeleteCancel: () => setConfirmingDelete(false),
    onDeleteConfirm: () => current && remove.mutate(current.id),
    onDeleteRequest: () => setConfirmingDelete(true),
    onDownload: () =>
      void withLink("attachment", (url) => downloadInBrowser(url, name)),
    onDraft: setDraft,
    onNext: index < items.length - 1 ? () => go(1) : undefined,
    onOpenPdf: () => void withLink("inline", async (url) => openFileUrl(url)),
    onPrev: index > 0 ? () => go(-1) : undefined,
    onRenameCancel: () => setRenaming(false),
    onRenameRequest: () => setRenaming(true),
    onRenameSave: () => current && save.mutate({ id: current.id, name: draft }),
    onShare: () =>
      void withLink("attachment", async (url) => shareFileUrl(url, name)),
    onZoomIn: () => setZoom((value) => Math.min(MAX_ZOOM, value + ZOOM_STEP)),
    onZoomOut: () => setZoom((value) => Math.max(MIN_ZOOM, value - ZOOM_STEP)),
    renameFailed: save.status === "error",
    renaming,
    total: items.length,
    zoom,
  };
}

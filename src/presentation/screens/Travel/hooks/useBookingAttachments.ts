import { useEffect, useRef, useState } from "react";
import { Linking, Platform } from "react-native";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { TripRefused } from "@domain/entities/errors";
import {
  BookingAttachment,
  BookingAttachments,
} from "@domain/entities/travel/TripAttachmentEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import {
  openFileUrl,
  type PickedAttachment,
  pickFiles,
  pickFromCamera,
  pickFromGallery,
  prepareImage,
} from "@infrastructure/files";
import { useTranslation, useTranslationLocale } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import {
  checkFile,
  checkSize,
  displayName,
  fileKindOf,
  formatBytes,
} from "@screens/Travel/models/attachmentFiles";
import { takePendingAttachments } from "@screens/Travel/models/pendingAttachments";

export interface AttachmentNotice {
  key: TranslationKeys;
  params: Record<string, string>;
}

export type AttachmentsVM = ReturnType<typeof useBookingAttachments>;
export interface UploadItem {
  errorKey?: TranslationKeys;
  errorParams?: Record<string, string>;
  file: PickedAttachment;
  id: string;
  name: string;
  percent: number;
  state: "failed" | "queued" | "uploading";
}

const FALLBACK_MAX_BYTES = 15 * 1024 * 1024;
const FALLBACK_MAX_SIDE = 2400;
const FALLBACK_MAX_COUNT = 10;
// FR 10: up to 3 files go out at the same time.
const MAX_PARALLEL = 3;

let counter = 0;

function nextId() {
  counter += 1;

  return `upload-${counter}`;
}

// Spec 152: the attachments of a booking: the list, the uploads in progress (3 at a time, each with its progress and its
// "Try again"), the attach sheet, rename / reorder / delete and opening a file. The files are sent one per request
// straight through the use case: the fetcher mutation keeps one status, and the tiles need one per file.
function useBookingAttachments(params: {
  bookingId: string;
  canWrite: boolean;
  tripId: string;
}) {
  const { bookingId, tripId } = params;
  const { t } = useTranslation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const { openModal } = useModalNavigation();
  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const [notices, setNotices] = useState<AttachmentNotice[]>([]);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [menuFor, setMenuFor] = useState<BookingAttachment>();
  const [confirming, setConfirming] = useState<BookingAttachment>();
  const [cameraDenied, setCameraDenied] = useState(false);
  const started = useRef(new Set<string>());
  const controllers = useRef(new Map<string, AbortController>());
  const mounted = useRef(true);

  const query = useQuery<BookingAttachments>({
    cacheKey: travelKeys.attachments(bookingId),
    fetch: async () => useCases.getBookingAttachmentsUseCase.execute(bookingId),
  });
  const remove = useMutation({
    cacheKey: [useCases.deleteBookingAttachmentUseCase.uniqueName],
    fetch: useCases.deleteBookingAttachmentUseCase.execute,
  });
  const reorder = useMutation({
    cacheKey: [useCases.reorderBookingAttachmentsUseCase.uniqueName],
    fetch: useCases.reorderBookingAttachmentsUseCase.execute,
  });

  const data = query.data;
  const items = data?.items ?? [];
  const limits = data?.limits;
  const maxBytes = limits?.maxBytes ?? FALLBACK_MAX_BYTES;
  const maxCount = limits?.maxPerBooking ?? FALLBACK_MAX_COUNT;
  const canWrite = params.canWrite && data?.canWrite !== false;
  const total = items.length + uploads.length;
  const limitReached = total >= maxCount;

  useEffect(
    () => () => {
      mounted.current = false;
      controllers.current.forEach((controller) => controller.abort());
    },
    [],
  );

  useEffect(() => {
    if (remove.status === "success") {
      setConfirming(undefined);
      void invalidateTravel();
    }
    if (reorder.status === "success" || reorder.status === "error") {
      void invalidateTravel();
    }
  }, [remove.status, reorder.status]);

  function notify(notice: AttachmentNotice) {
    setNotices((current) => [...current.slice(-2), notice]);
  }

  function errorOf(error: unknown): AttachmentNotice {
    if (error instanceof TripRefused) {
      const { details } = error;

      switch (error.tripCode) {
        case "ATTACHMENT_BOOKING_LIMIT":
          return {
            key: "travel.attachments.error.limit",
            params: { max: String(details.max ?? maxCount) },
          };
        case "ATTACHMENT_QUOTA_EXCEEDED":
          return {
            key: "travel.attachments.error.quota",
            params: {
              limit: formatBytes(details.limitBytes ?? 0, languageTag),
              used: formatBytes(details.usedBytes ?? 0, languageTag),
            },
          };
        case "ATTACHMENT_TOO_LARGE":
          return {
            key: "travel.attachments.error.tooLarge",
            params: {
              name: "",
              size: formatBytes(details.maxBytes ?? maxBytes, languageTag),
            },
          };
        case "ATTACHMENT_TYPE_NOT_ALLOWED":
          return { key: "travel.attachments.error.type", params: {} };
        case "ATTACHMENT_UNREADABLE":
          return {
            key: "travel.attachments.error.unreadable",
            params: { name: "" },
          };
        default:
      }
    }

    return { key: "travel.attachments.error.generic", params: {} };
  }

  function update(id: string, change: Partial<UploadItem>) {
    if (mounted.current) {
      setUploads((current) =>
        current.map((item) => (item.id === id ? { ...item, ...change } : item)),
      );
    }
  }

  async function send(item: UploadItem) {
    const controller = new AbortController();

    controllers.current.set(item.id, controller);
    update(item.id, { percent: 0, state: "uploading" });

    try {
      await useCases.uploadBookingAttachmentUseCase.execute({
        bookingId,
        file: item.file,
        name: item.name,
        onProgress: (percent) => update(item.id, { percent }),
        signal: controller.signal,
      });
      void invalidateTravel();

      if (mounted.current) {
        setUploads((current) =>
          current.filter((value) => value.id !== item.id),
        );
      }
    } catch (error) {
      const failure = errorOf(error);

      update(item.id, {
        errorKey: failure.key,
        errorParams: {
          ...failure.params,
          name: item.name,
        },
        state: "failed",
      });
    } finally {
      controllers.current.delete(item.id);
      started.current.delete(item.id);
    }
  }

  useEffect(() => {
    const active = uploads.filter((item) => item.state === "uploading").length;
    const room = MAX_PARALLEL - active;

    uploads
      .filter(
        (item) => item.state === "queued" && !started.current.has(item.id),
      )
      .slice(0, Math.max(0, room))
      .forEach((item) => {
        started.current.add(item.id);
        void send(item);
      });
    // `send` closes over fresh state each render; only the list of uploads decides when to start.
  }, [uploads]);

  function nameFor(file: PickedAttachment): string {
    if (/^photo-\d+\./.test(file.name)) {
      return t("travel.attachments.photoName", {
        date: new Intl.DateTimeFormat(languageTag, {
          day: "numeric",
          month: "short",
        }).format(new Date()),
      });
    }

    return displayName(file.name);
  }

  async function addFiles(files: PickedAttachment[]) {
    let count = total;

    for (const file of files) {
      if (count >= maxCount) {
        notify({
          key: "travel.attachments.error.limit",
          params: { max: String(maxCount) },
        });
        break;
      }

      const refusal = checkFile(file, {
        isWeb: Platform.OS === "web",
        languageTag,
        maxBytes,
      });

      if (refusal) {
        notify(refusal);
        continue;
      }

      let ready = file;

      if (fileKindOf(file) !== "pdf") {
        try {
          ready = await prepareImage(
            file,
            limits?.imageMaxSide ?? FALLBACK_MAX_SIDE,
          );
        } catch {
          notify({
            key: "travel.attachments.error.unreadable",
            params: { name: file.name },
          });
          continue;
        }

        const tooBig = checkSize(ready, { languageTag, maxBytes });

        if (tooBig) {
          notify(tooBig);
          continue;
        }
      }

      count += 1;
      setUploads((current) => [
        ...current,
        {
          file: ready,
          id: nextId(),
          name: nameFor(file),
          percent: 0,
          state: "queued",
        },
      ]);
    }
  }

  useEffect(() => {
    if (!data) {
      return;
    }

    const pending = takePendingAttachments(bookingId);

    if (pending.length > 0) {
      void addFiles(pending);
    }
  }, [bookingId, !!data]);

  async function pick(
    picker: () => Promise<Awaited<ReturnType<typeof pickFiles>>>,
  ) {
    setSheetOpen(false);

    const result = await picker();

    if (result.status === "denied") {
      setCameraDenied(true);
    } else if (result.status === "ok") {
      setCameraDenied(false);
      await addFiles(result.files);
    }
  }

  async function onOpen(item: BookingAttachment) {
    if (item.extension !== "pdf") {
      openModal("travel_attachment_viewer", {
        bookingId,
        from: "booking",
        id: item.id,
        tripId,
      });

      return;
    }

    try {
      const link = await useCases.linkBookingAttachmentUseCase.execute({
        disposition: "inline",
        id: item.id,
      });

      await openFileUrl(link.url);
    } catch (error) {
      notify(errorOf(error));
    }
  }

  function onMove(item: BookingAttachment, direction: -1 | 1) {
    const ids = items.map((value) => value.id);
    const from = ids.indexOf(item.id);
    const to = from + direction;

    if (from < 0 || to < 0 || to >= ids.length) {
      return;
    }

    [ids[from], ids[to]] = [ids[to], ids[from]];
    setMenuFor(undefined);
    reorder.mutate({ bookingId, ids });
  }

  return {
    attachments: items,
    cameraDenied,
    canAttach: canWrite && !limitReached,
    canWrite,
    confirming,
    errorKey:
      query.error && !data
        ? ("travel.attachments.loadError" as const)
        : undefined,
    isLoading: query.isFetching && !data,
    isPhone: Platform.OS !== "web",
    isRemoving: remove.status === "pending",
    languageTag,
    limitReached,
    limits,
    maxCount,
    menuFor,
    notices,
    onAdd: () => {
      if (Platform.OS === "web") {
        void pick(pickFiles);
      } else {
        setSheetOpen(true);
      }
    },
    onCamera: () => void pick(pickFromCamera),
    onConfirmDelete: () => confirming && remove.mutate(confirming.id),
    onDeleteCancel: () => setConfirming(undefined),
    onDeleteRequest: (item: BookingAttachment) => {
      setMenuFor(undefined);
      setConfirming(item);
    },
    onDismissNotice: (index: number) =>
      setNotices((current) =>
        current.filter((_, position) => position !== index),
      ),
    onDismissUpload: (id: string) =>
      setUploads((current) => current.filter((item) => item.id !== id)),
    onDropFiles: (files: PickedAttachment[]) => void addFiles(files),
    onFile: () => void pick(pickFiles),
    onGallery: () => void pick(pickFromGallery),
    onMenu: (item: BookingAttachment) => setMenuFor(item),
    onMenuClose: () => setMenuFor(undefined),
    onMoveLeft: (item: BookingAttachment) => onMove(item, -1),
    onMoveRight: (item: BookingAttachment) => onMove(item, 1),
    onOpen: (item: BookingAttachment) => void onOpen(item),
    onOpenSettings: () => void Linking.openSettings(),
    onRename: (item: BookingAttachment) => {
      setMenuFor(undefined);
      openModal("travel_attachment_viewer", {
        bookingId,
        from: "booking",
        id: item.id,
        rename: "1",
        tripId,
      });
    },
    onRetry: (id: string) => {
      update(id, { errorKey: undefined, state: "queued" });
    },
    onSheetClose: () => setSheetOpen(false),
    quotaWarn: limits?.quota.warn ? limits.quota : undefined,
    sheetOpen,
    uploads,
  };
}

export default useBookingAttachments;

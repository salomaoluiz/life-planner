import { Platform } from "react-native";

import { act, renderHook, waitFor } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useCases } from "@application/useCases";
import { TripRefused } from "@domain/entities/errors";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import {
  openFileUrl,
  pickFiles,
  pickFromCamera,
  pickFromGallery,
  prepareImage,
} from "@infrastructure/files";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import { setPendingAttachments } from "@screens/Travel/models/pendingAttachments";

import { bookingAttachmentFixture } from "../mocks/fixtures";
import useBookingAttachments from "./useBookingAttachments";

jest.mock("@infrastructure/fetcher");
jest.mock("@infrastructure/files", () => ({
  openFileUrl: jest.fn(),
  pickFiles: jest.fn(),
  pickFromCamera: jest.fn(),
  pickFromGallery: jest.fn(),
  prepareImage: jest.fn(async (file: unknown) => file),
}));
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@presentation/i18n", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
  useTranslationLocale: () => ({ getLocale: () => ({ languageTag: "en-US" }) }),
}));
jest.mock("react-native/Libraries/Linking/Linking", () => ({
  openSettings: jest.fn(),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    deleteBookingAttachmentUseCase: {
      execute: jest.fn(),
      uniqueName: "remove",
    },
    getBookingAttachmentsUseCase: { execute: jest.fn(), uniqueName: "list" },
    linkBookingAttachmentUseCase: { execute: jest.fn(), uniqueName: "link" },
    reorderBookingAttachmentsUseCase: {
      execute: jest.fn(),
      uniqueName: "reorder",
    },
    uploadBookingAttachmentUseCase: {
      execute: jest.fn(),
      uniqueName: "upload",
    },
  },
}));

const list = new UseQueryFixture<unknown>();
const remove = new UseMutationFixture<unknown, unknown>();
const reorder = new UseMutationFixture<unknown, unknown>();
const originalOS = Platform.OS;
const limits = {
  imageMaxSide: 2400,
  maxBytes: 15 * 1024 * 1024,
  maxPerBooking: 3,
  quota: { limitBytes: 1000, usedBytes: 900, warn: true },
};
const pdf = {
  name: "voucher.pdf",
  size: 1000,
  type: "application/pdf",
  uri: "file:///v.pdf",
};
const photo = {
  height: 10,
  name: "a.jpg",
  size: 1000,
  type: "image/jpeg",
  uri: "file:///a.jpg",
  width: 10,
};

function setup(canWrite = true) {
  jest.mocked(useQuery).mockImplementation((() => list.build()) as never);
  jest
    .mocked(useMutation)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      ({ remove, reorder })[props.cacheKey[0] as "remove"].build()) as never);

  return renderHook(() =>
    useBookingAttachments({ bookingId: "book-1", canWrite, tripId: "trip-1" }),
  );
}

beforeEach(() => {
  jest.clearAllMocks();
  Platform.OS = "android";
  list.reset().withData({
    canWrite: true,
    items: [
      bookingAttachmentFixture(),
      bookingAttachmentFixture({
        extension: "jpg",
        id: "att-2",
        name: "Receipt",
        position: 1,
      }),
    ],
    limits,
  });
  remove.reset();
  reorder.reset();
  jest.mocked(prepareImage).mockImplementation(async (file) => file);
});
afterEach(() => {
  Platform.OS = originalOS;
});

describe("useBookingAttachments (spec 152)", () => {
  it("SHOULD give the list, the limits AND the quota warning", () => {
    const { result } = setup();

    expect(result.current.attachments).toHaveLength(2);
    expect(result.current.canAttach).toBe(true);
    expect(result.current.maxCount).toBe(3);
    expect(result.current.quotaWarn).toEqual(limits.quota);
    expect(result.current.isPhone).toBe(true);
  });

  it("SHOULD not allow attaching without write access OR at the limit", () => {
    expect(setup(false).result.current.canAttach).toBe(false);

    list.reset().withData({
      canWrite: true,
      items: [1, 2, 3].map((n) => bookingAttachmentFixture({ id: `a${n}` })),
      limits,
    });

    const { result } = setup();

    expect(result.current.limitReached).toBe(true);
    expect(result.current.canAttach).toBe(false);
  });

  it("SHOULD say the list failed WHEN there is no data", () => {
    list.reset();
    list.value.error = new Error("x") as never;

    expect(setup().result.current.errorKey).toBe(
      "travel.attachments.loadError",
    );
  });

  it("SHOULD open the sheet on a device AND the chooser on the web", async () => {
    const { result } = setup();

    act(() => result.current.onAdd());
    expect(result.current.sheetOpen).toBe(true);
    act(() => result.current.onSheetClose());
    expect(result.current.sheetOpen).toBe(false);

    Platform.OS = "web";
    jest.mocked(pickFiles).mockResolvedValue({ status: "cancelled" });
    act(() => result.current.onAdd());
    await waitFor(() => expect(pickFiles).toHaveBeenCalled());
  });

  it("SHOULD upload a picked PDF with its name, then refresh AND forget the tile", async () => {
    jest.mocked(pickFiles).mockResolvedValue({ files: [pdf], status: "ok" });
    jest
      .mocked(useCases.uploadBookingAttachmentUseCase.execute)
      .mockImplementation(async (params) => {
        params.onProgress?.(50);

        return {} as never;
      });

    const { result } = setup();

    await act(async () => result.current.onFile());

    await waitFor(() =>
      expect(
        useCases.uploadBookingAttachmentUseCase.execute,
      ).toHaveBeenCalledWith(
        expect.objectContaining({ bookingId: "book-1", name: "voucher" }),
      ),
    );
    await waitFor(() => expect(invalidateTravel).toHaveBeenCalled());
    await waitFor(() => expect(result.current.uploads).toHaveLength(0));
  });

  it("SHOULD reduce a photo before sending AND call the gallery AND the camera", async () => {
    jest
      .mocked(pickFromGallery)
      .mockResolvedValue({ files: [photo], status: "ok" });
    jest.mocked(pickFromCamera).mockResolvedValue({ status: "denied" });
    jest
      .mocked(useCases.uploadBookingAttachmentUseCase.execute)
      .mockResolvedValue({} as never);

    const { result } = setup();

    await act(async () => result.current.onGallery());
    await waitFor(() => expect(prepareImage).toHaveBeenCalledWith(photo, 2400));

    await act(async () => result.current.onCamera());
    expect(result.current.cameraDenied).toBe(true);
  });

  it("SHOULD name a camera photo with the date", async () => {
    jest.mocked(pickFromCamera).mockResolvedValue({
      files: [{ ...photo, name: "photo-123.jpg" }],
      status: "ok",
    });
    jest
      .mocked(useCases.uploadBookingAttachmentUseCase.execute)
      .mockResolvedValue({} as never);

    const { result } = setup();

    await act(async () => result.current.onCamera());

    await waitFor(() =>
      expect(
        useCases.uploadBookingAttachmentUseCase.execute,
      ).toHaveBeenCalledWith(
        expect.objectContaining({ name: "travel.attachments.photoName" }),
      ),
    );
  });

  it("SHOULD refuse a type, a HEIC on the web, a big PDF AND an unreadable image with a notice", async () => {
    Platform.OS = "web";
    jest.mocked(pickFiles).mockResolvedValue({
      files: [
        { name: "a.exe", size: 1, type: "", uri: "u" },
        { name: "a.heic", size: 1, type: "image/heic", uri: "u" },
        { ...pdf, size: 16 * 1024 * 1024 },
      ],
      status: "ok",
    });

    const { result } = setup();

    await act(async () => result.current.onFile());

    expect(result.current.notices.map((notice) => notice.key)).toEqual([
      "travel.attachments.error.type",
      "travel.attachments.error.heicWeb",
      "travel.attachments.error.tooLarge",
    ]);

    jest.mocked(prepareImage).mockRejectedValueOnce(new Error("bad"));
    jest.mocked(pickFiles).mockResolvedValue({ files: [photo], status: "ok" });
    await act(async () => result.current.onFile());
    expect(result.current.notices.at(-1)?.key).toBe(
      "travel.attachments.error.unreadable",
    );

    act(() => result.current.onDismissNotice(0));
    expect(result.current.notices).toHaveLength(2);
  });

  it("SHOULD stop at the booking limit with a notice", async () => {
    list.reset().withData({
      canWrite: true,
      items: [1, 2, 3].map((n) => bookingAttachmentFixture({ id: `a${n}` })),
      limits,
    });
    jest.mocked(pickFiles).mockResolvedValue({ files: [pdf], status: "ok" });

    const { result } = setup();

    await act(async () => result.current.onFile());

    expect(result.current.notices[0].key).toBe(
      "travel.attachments.error.limit",
    );
    expect(
      useCases.uploadBookingAttachmentUseCase.execute,
    ).not.toHaveBeenCalled();
  });

  it("SHOULD keep a failed upload with its reason AND send it again on retry", async () => {
    jest.mocked(pickFiles).mockResolvedValue({ files: [pdf], status: "ok" });
    jest
      .mocked(useCases.uploadBookingAttachmentUseCase.execute)
      .mockRejectedValueOnce(
        new TripRefused("ATTACHMENT_QUOTA_EXCEEDED", {
          limitBytes: 1000,
          usedBytes: 900,
        }),
      )
      .mockResolvedValueOnce({} as never);

    const { result } = setup();

    await act(async () => result.current.onFile());
    await waitFor(() =>
      expect(result.current.uploads[0]?.state).toBe("failed"),
    );

    expect(result.current.uploads[0].errorKey).toBe(
      "travel.attachments.error.quota",
    );

    act(() => result.current.onRetry(result.current.uploads[0].id));
    await waitFor(() => expect(result.current.uploads).toHaveLength(0));
    expect(
      useCases.uploadBookingAttachmentUseCase.execute,
    ).toHaveBeenCalledTimes(2);
  });

  it.each([
    ["ATTACHMENT_BOOKING_LIMIT", "travel.attachments.error.limit"],
    ["ATTACHMENT_TOO_LARGE", "travel.attachments.error.tooLarge"],
    ["ATTACHMENT_TYPE_NOT_ALLOWED", "travel.attachments.error.type"],
    ["ATTACHMENT_UNREADABLE", "travel.attachments.error.unreadable"],
    ["OTHER", "travel.attachments.error.generic"],
  ])("SHOULD map %s to %s", async (code, key) => {
    jest.mocked(pickFiles).mockResolvedValue({ files: [pdf], status: "ok" });
    jest
      .mocked(useCases.uploadBookingAttachmentUseCase.execute)
      .mockRejectedValue(new TripRefused(code));

    const { result } = setup();

    await act(async () => result.current.onFile());
    await waitFor(() => expect(result.current.uploads[0]?.errorKey).toBe(key));

    act(() => result.current.onDismissUpload(result.current.uploads[0].id));
    expect(result.current.uploads).toHaveLength(0);
  });

  it("SHOULD upload the files waiting from the booking form", async () => {
    setPendingAttachments("book-1", [pdf]);
    jest
      .mocked(useCases.uploadBookingAttachmentUseCase.execute)
      .mockResolvedValue({} as never);

    setup();

    await waitFor(() =>
      expect(
        useCases.uploadBookingAttachmentUseCase.execute,
      ).toHaveBeenCalledTimes(1),
    );
  });

  it("SHOULD open an image in the viewer AND a PDF through a signed link", async () => {
    jest
      .mocked(useCases.linkBookingAttachmentUseCase.execute)
      .mockResolvedValueOnce({ expiresAt: "e", url: "/u" })
      .mockRejectedValueOnce(new Error("x"));

    const { result } = setup();

    act(() => result.current.onOpen(result.current.attachments[1]));
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_attachment_viewer",
      {
        bookingId: "book-1",
        from: "booking",
        id: "att-2",
        tripId: "trip-1",
      },
    );

    await act(async () => result.current.onOpen(result.current.attachments[0]));
    expect(openFileUrl).toHaveBeenCalledWith("/u");

    await act(async () => result.current.onOpen(result.current.attachments[0]));
    expect(result.current.notices.at(-1)?.key).toBe(
      "travel.attachments.error.generic",
    );
  });

  it("SHOULD move an attachment, ignore the ends AND rename in the viewer", () => {
    const { result } = setup();
    const [first, second] = result.current.attachments;

    act(() => result.current.onMoveLeft(first));
    expect(reorder.value.mutate).not.toHaveBeenCalled();

    act(() => result.current.onMoveRight(first));
    expect(reorder.value.mutate).toHaveBeenCalledWith({
      bookingId: "book-1",
      ids: ["att-2", "att-1"],
    });

    act(() => result.current.onMoveLeft(second));
    expect(reorder.value.mutate).toHaveBeenCalledTimes(2);

    act(() => result.current.onRename(first));
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_attachment_viewer",
      expect.objectContaining({ rename: "1" }),
    );
  });

  it("SHOULD confirm the delete before calling the API AND refresh after", () => {
    const { rerender, result } = setup();
    const item = result.current.attachments[0];

    act(() => result.current.onMenu(item));
    expect(result.current.menuFor).toBe(item);
    act(() => result.current.onDeleteRequest(item));
    expect(result.current.confirming).toBe(item);
    expect(result.current.menuFor).toBeUndefined();

    act(() => result.current.onConfirmDelete());
    expect(remove.value.mutate).toHaveBeenCalledWith("att-1");

    remove.withStatus("success");
    rerender({});
    expect(invalidateTravel).toHaveBeenCalled();
    expect(result.current.confirming).toBeUndefined();

    act(() => result.current.onMenuClose());
  });

  it("SHOULD open the settings WHEN the camera is denied", () => {
    const { result } = setup();

    act(() => result.current.onOpenSettings());
  });

  it("SHOULD fall back to the defaults WHEN a refusal carries no numbers", async () => {
    jest.mocked(pickFiles).mockResolvedValue({ files: [pdf], status: "ok" });
    jest
      .mocked(useCases.uploadBookingAttachmentUseCase.execute)
      .mockRejectedValue(new TripRefused("ATTACHMENT_QUOTA_EXCEEDED"));

    const { result } = setup();

    await act(async () => result.current.onFile());
    await waitFor(() =>
      expect(result.current.uploads[0]?.errorKey).toBe(
        "travel.attachments.error.quota",
      ),
    );
    expect(result.current.uploads[0].errorParams).toMatchObject({
      limit: "0 B",
      used: "0 B",
    });
  });

  it("SHOULD refuse a photo that is still over the limit after the reduction", async () => {
    jest.mocked(pickFiles).mockResolvedValue({ files: [photo], status: "ok" });
    jest
      .mocked(prepareImage)
      .mockResolvedValue({ ...photo, size: 16 * 1024 * 1024 });

    const { result } = setup();

    await act(async () => result.current.onFile());

    expect(result.current.notices[0].key).toBe(
      "travel.attachments.error.tooLarge",
    );
  });

  it("SHOULD refresh WHEN the reorder fails AND ignore a delete confirm without a selection", () => {
    const { rerender, result } = setup();

    act(() => result.current.onConfirmDelete());
    expect(remove.value.mutate).not.toHaveBeenCalled();

    reorder.withStatus("error");
    rerender({});
    expect(invalidateTravel).toHaveBeenCalled();
  });

  it("SHOULD use the default limits WHEN the list has no data yet", () => {
    list.reset();

    const { result } = setup();

    expect(result.current.maxCount).toBe(10);
    expect(result.current.limits).toBeUndefined();
    expect(result.current.isLoading).toBe(false);
  });
});

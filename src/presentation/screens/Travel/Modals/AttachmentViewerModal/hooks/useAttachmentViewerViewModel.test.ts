import { useLocalSearchParams } from "expo-router";
import { Platform } from "react-native";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useCases } from "@application/useCases";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import {
  downloadInBrowser,
  openFileUrl,
  shareFileUrl,
} from "@infrastructure/files";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import { bookingAttachmentFixture } from "../../../mocks/fixtures";
import useAttachmentViewerViewModel from "./useAttachmentViewerViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@infrastructure/files", () => ({
  absoluteUrl: (url: string) => `http://api.test${url}`,
  downloadInBrowser: jest.fn(),
  openFileUrl: jest.fn(),
  shareFileUrl: jest.fn(),
}));
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@presentation/i18n", () => ({
  useTranslationLocale: () => ({ getLocale: () => ({ languageTag: "en-US" }) }),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    deleteBookingAttachmentUseCase: {
      execute: jest.fn(),
      uniqueName: "remove",
    },
    getBookingAttachmentsUseCase: { execute: jest.fn(), uniqueName: "list" },
    linkBookingAttachmentUseCase: { execute: jest.fn(), uniqueName: "link" },
    renameBookingAttachmentUseCase: {
      execute: jest.fn(),
      uniqueName: "rename",
    },
  },
}));

const list = new UseQueryFixture<unknown>();
const link = new UseQueryFixture<unknown>();
const save = new UseMutationFixture<unknown, unknown>();
const remove = new UseMutationFixture<unknown, unknown>();
const originalOS = Platform.OS;
const first = bookingAttachmentFixture({
  extension: "jpg",
  id: "att-1",
  name: "Receipt",
});
const second = bookingAttachmentFixture({ id: "att-2", name: "Pass" });

function setup() {
  jest
    .mocked(useQuery)
    .mockImplementation((({ cacheKey }: { cacheKey: string[] }) =>
      cacheKey.includes("link") ? link.build() : list.build()) as never);
  jest
    .mocked(useMutation)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      ({ remove, rename: save })[
        props.cacheKey[0] as "remove"
      ].build()) as never);

  return renderHook(() => useAttachmentViewerViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  Platform.OS = "web";
  list.reset().withData({ canWrite: true, items: [first, second], limits: {} });
  link.reset().withData({ expiresAt: "e", url: "/api/v1/file?sig=1" });
  save.reset();
  remove.reset();
  jest
    .mocked(useLocalSearchParams)
    .mockReturnValue({ bookingId: "book-1", id: "att-1", tripId: "trip-1" });
});
afterEach(() => {
  Platform.OS = originalOS;
});

describe("useAttachmentViewerViewModel (spec 152 FR 17)", () => {
  it("SHOULD show the current attachment, its position, meta AND signed image URL", () => {
    const { result } = setup();

    expect(result.current.attachment?.id).toBe("att-1");
    expect(result.current.index).toBe(0);
    expect(result.current.total).toBe(2);
    expect(result.current.imageUrl).toBe("http://api.test/api/v1/file?sig=1");
    expect(result.current.meta).toMatchObject({ name: "Ana", size: "184 KB" });
    expect(result.current.canWrite).toBe(true);
    expect(result.current.isDevice).toBe(false);
  });

  it("SHOULD go next AND previous, resetting the zoom, with no arrow at the ends", () => {
    const { result } = setup();

    expect(result.current.onPrev).toBeUndefined();

    act(() => result.current.onZoomIn());
    expect(result.current.zoom).toBe(1.25);
    act(() => result.current.onNext?.());
    expect(result.current.attachment?.id).toBe("att-2");
    expect(result.current.zoom).toBe(1);
    expect(result.current.onNext).toBeUndefined();

    act(() => result.current.onPrev?.());
    expect(result.current.attachment?.id).toBe("att-1");
  });

  it("SHOULD keep the zoom between 50% and 300%", () => {
    const { result } = setup();

    for (let step = 0; step < 12; step += 1) {
      act(() => result.current.onZoomIn());
    }
    expect(result.current.zoom).toBe(3);

    for (let step = 0; step < 20; step += 1) {
      act(() => result.current.onZoomOut());
    }
    expect(result.current.zoom).toBe(0.5);
  });

  it("SHOULD rename with the typed name AND refresh after it is saved", () => {
    const { rerender, result } = setup();

    act(() => result.current.onRenameRequest());
    expect(result.current.renaming).toBe(true);
    expect(result.current.draft).toBe("Receipt");

    act(() => result.current.onDraft("Ingresso"));
    act(() => result.current.onRenameSave());
    expect(save.value.mutate).toHaveBeenCalledWith({
      id: "att-1",
      name: "Ingresso",
    });

    save.withStatus("success");
    rerender({});
    expect(invalidateTravel).toHaveBeenCalled();
    expect(result.current.renaming).toBe(false);

    act(() => result.current.onRenameRequest());
    act(() => result.current.onRenameCancel());
    expect(result.current.renaming).toBe(false);
  });

  it("SHOULD open already renaming WHEN the route asks for it", () => {
    jest.mocked(useLocalSearchParams).mockReturnValue({
      bookingId: "book-1",
      id: "att-1",
      rename: "1",
      tripId: "trip-1",
    });

    expect(setup().result.current.renaming).toBe(true);
  });

  it("SHOULD confirm the delete, call the API AND close after it", () => {
    const { rerender, result } = setup();

    act(() => result.current.onDeleteRequest());
    expect(result.current.confirmingDelete).toBe(true);
    act(() => result.current.onDeleteConfirm());
    expect(remove.value.mutate).toHaveBeenCalledWith("att-1");

    act(() => result.current.onDeleteCancel());
    expect(result.current.confirmingDelete).toBe(false);

    remove.withStatus("success");
    rerender({});
    expect(modalNavigation.closeModal).toHaveBeenCalled();
  });

  it("SHOULD download on the web, share on a device AND open a PDF", async () => {
    jest
      .mocked(useCases.linkBookingAttachmentUseCase.execute)
      .mockResolvedValue({ expiresAt: "e", url: "/api/v1/signed" });

    const { result } = setup();

    await act(async () => result.current.onDownload());
    expect(downloadInBrowser).toHaveBeenCalledWith(
      "/api/v1/signed",
      "Receipt.jpg",
    );

    await act(async () => result.current.onShare());
    expect(shareFileUrl).toHaveBeenCalledWith("/api/v1/signed", "Receipt.jpg");

    await act(async () => result.current.onOpenPdf());
    expect(openFileUrl).toHaveBeenCalledWith("/api/v1/signed");
  });

  it("SHOULD say it failed WHEN the link cannot be made OR the list failed", async () => {
    jest
      .mocked(useCases.linkBookingAttachmentUseCase.execute)
      .mockRejectedValue(new Error("x"));

    const { result } = setup();

    await act(async () => result.current.onDownload());
    expect(result.current.errorKey).toBe("travel.viewer.error");
  });

  it("SHOULD have no data for a missing list", () => {
    list.reset();
    list.value.error = new Error("x") as never;

    const { result } = setup();

    expect(result.current.errorKey).toBe("travel.viewer.error");
    expect(result.current.attachment).toBeUndefined();
    expect(result.current.meta).toBeUndefined();

    act(() => result.current.onClose());
    expect(modalNavigation.closeModal).toHaveBeenCalled();
  });

  it("SHOULD go back to the booking WHEN it was opened from the booking", () => {
    jest.mocked(useLocalSearchParams).mockReturnValue({
      bookingId: "book-1",
      from: "booking",
      id: "att-1",
      tripId: "trip-1",
    });

    const { result } = setup();

    act(() => result.current.onClose());

    expect(modalNavigation.replaceModal).toHaveBeenCalledWith(
      "travel_booking",
      {
        bookingId: "book-1",
        tripId: "trip-1",
      },
    );
    expect(modalNavigation.closeModal).not.toHaveBeenCalled();
  });
});

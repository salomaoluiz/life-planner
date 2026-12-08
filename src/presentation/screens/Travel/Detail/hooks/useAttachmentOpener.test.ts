import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useCases } from "@application/useCases";
import { openFileUrl } from "@infrastructure/files";

import { bookingAttachmentFixture } from "../../mocks/fixtures";
import useAttachmentOpener from "./useAttachmentOpener";

jest.mock("@infrastructure/files", () => ({ openFileUrl: jest.fn() }));
jest.mock("@application/useCases", () => ({
  useCases: {
    getBookingAttachmentsUseCase: { execute: jest.fn() },
    linkBookingAttachmentUseCase: { execute: jest.fn() },
  },
}));

const image = bookingAttachmentFixture({ extension: "jpg", id: "att-1" });
const pdf = bookingAttachmentFixture({ id: "att-2" });

function setup() {
  return renderHook(() => useAttachmentOpener("book-1", "trip-1"));
}

beforeEach(() => jest.clearAllMocks());

describe("useAttachmentOpener (spec 152 FR 24)", () => {
  it("SHOULD open the viewer WHEN the only attachment is an image", async () => {
    jest
      .mocked(useCases.getBookingAttachmentsUseCase.execute)
      .mockResolvedValue({ items: [image] } as never);

    const { result } = setup();

    await act(async () => result.current.onPress());

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_attachment_viewer",
      {
        bookingId: "book-1",
        id: "att-1",
        tripId: "trip-1",
      },
    );
  });

  it("SHOULD open the PDF through a signed link WHEN it is the only one", async () => {
    jest
      .mocked(useCases.getBookingAttachmentsUseCase.execute)
      .mockResolvedValue({ items: [pdf] } as never);
    jest
      .mocked(useCases.linkBookingAttachmentUseCase.execute)
      .mockResolvedValue({ expiresAt: "e", url: "/u" });

    const { result } = setup();

    await act(async () => result.current.onPress());

    expect(openFileUrl).toHaveBeenCalledWith("/u");
  });

  it("SHOULD list the attachments WHEN there are several AND open the picked one", async () => {
    jest
      .mocked(useCases.getBookingAttachmentsUseCase.execute)
      .mockResolvedValue({ items: [image, pdf] } as never);

    const { result } = setup();

    await act(async () => result.current.onPress());
    expect(result.current.items).toHaveLength(2);

    await act(async () => result.current.onPick(image));
    expect(result.current.items).toBeUndefined();
    expect(modalNavigation.openModal).toHaveBeenCalled();

    await act(async () => result.current.onPress());
    act(() => result.current.onClose());
    expect(result.current.items).toBeUndefined();
  });

  it("SHOULD say it failed WHEN the read OR the link fails", async () => {
    jest
      .mocked(useCases.getBookingAttachmentsUseCase.execute)
      .mockRejectedValue(new Error("x"));

    const { result } = setup();

    await act(async () => result.current.onPress());
    expect(result.current.failed).toBe(true);

    jest
      .mocked(useCases.linkBookingAttachmentUseCase.execute)
      .mockRejectedValue(new Error("y"));
    await act(async () => result.current.onPick(pdf));
    expect(result.current.failed).toBe(true);
  });
});

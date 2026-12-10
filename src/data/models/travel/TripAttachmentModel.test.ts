import TripAttachmentModel from "./TripAttachmentModel";

const limits = {
  imageMaxSide: 2400,
  maxBytes: 15728640,
  maxPerBooking: 10,
  quota: { limitBytes: 1000, usedBytes: 900, warn: true },
};

describe("TripAttachmentModel", () => {
  it("SHOULD map an image with dimensions, thumbnail and uploader", () => {
    expect(
      TripAttachmentModel.toAttachment({
        contentType: "image/jpeg",
        createdAt: "2027-01-10T14:02:11Z",
        extension: "jpg",
        height: 1800,
        id: "a-1",
        name: "Recibo",
        position: 1,
        sizeBytes: 100,
        thumbUrl: "/api/v1/x",
        uploadedBy: { id: "u-1", name: "Ana" },
        width: 2400,
      }),
    ).toEqual({
      contentType: "image/jpeg",
      createdAt: "2027-01-10T14:02:11Z",
      extension: "jpg",
      height: 1800,
      id: "a-1",
      name: "Recibo",
      position: 1,
      sizeBytes: 100,
      thumbUrl: "/api/v1/x",
      uploadedBy: { id: "u-1", name: "Ana" },
      width: 2400,
    });
  });

  it("SHOULD leave the omitted fields of a PDF out", () => {
    expect(
      TripAttachmentModel.toAttachment({
        extension: "pdf",
        id: "a-2",
        name: "P",
      }),
    ).toMatchObject({
      height: undefined,
      thumbUrl: undefined,
      uploadedBy: undefined,
    });
  });

  it("SHOULD map the list, the write result, the limits AND the link", () => {
    expect(
      TripAttachmentModel.toAttachments({
        canWrite: true,
        items: [{ id: "a" }],
        limits,
      }),
    ).toMatchObject({ canWrite: true, items: [{ id: "a" }], limits });
    expect(
      TripAttachmentModel.toWrite({ item: { id: "a" }, limits }).limits.quota
        .warn,
    ).toBe(true);
    expect(TripAttachmentModel.toAttachments({}).limits.maxPerBooking).toBe(0);
    expect(TripAttachmentModel.toLink({ expiresAt: "e", url: "/u" })).toEqual({
      expiresAt: "e",
      url: "/u",
    });
  });
});

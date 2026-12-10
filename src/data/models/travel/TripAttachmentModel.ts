import {
  AttachmentExtension,
  AttachmentLimits,
  AttachmentLink,
  AttachmentWrite,
  BookingAttachment,
  BookingAttachments,
} from "@domain/entities/travel/TripAttachmentEntities";

type Json = Record<string, unknown>;

// Spec 152 section 7: absent optional fields are omitted by the API.
class TripAttachmentModel {
  static toAttachment(data: Json): BookingAttachment {
    const uploadedBy = data.uploadedBy as Json | undefined;

    return {
      contentType: data.contentType as string,
      createdAt: data.createdAt as string,
      extension: data.extension as AttachmentExtension,
      height: optionalNumber(data.height),
      id: data.id as string,
      name: data.name as string,
      position: Number(data.position ?? 0),
      sizeBytes: Number(data.sizeBytes ?? 0),
      thumbUrl: typeof data.thumbUrl === "string" ? data.thumbUrl : undefined,
      uploadedBy: uploadedBy
        ? { id: uploadedBy.id as string, name: uploadedBy.name as string }
        : undefined,
      width: optionalNumber(data.width),
    };
  }

  static toAttachments(data: Json): BookingAttachments {
    return {
      canWrite: data.canWrite === true,
      items: ((data.items as Json[] | undefined) ?? []).map((item) =>
        TripAttachmentModel.toAttachment(item),
      ),
      limits: TripAttachmentModel.toLimits(data.limits as Json),
    };
  }

  static toLimits(data: Json): AttachmentLimits {
    const quota = (data?.quota as Json | undefined) ?? {};

    return {
      imageMaxSide: Number(data?.imageMaxSide ?? 2400),
      maxBytes: Number(data?.maxBytes ?? 0),
      maxPerBooking: Number(data?.maxPerBooking ?? 0),
      quota: {
        limitBytes: Number(quota.limitBytes ?? 0),
        usedBytes: Number(quota.usedBytes ?? 0),
        warn: quota.warn === true,
      },
    };
  }

  static toLink(data: Json): AttachmentLink {
    return { expiresAt: data.expiresAt as string, url: data.url as string };
  }

  static toWrite(data: Json): AttachmentWrite {
    return {
      item: TripAttachmentModel.toAttachment(data.item as Json),
      limits: TripAttachmentModel.toLimits(data.limits as Json),
    };
  }
}

function optionalNumber(value: unknown): number | undefined {
  return typeof value === "number" ? value : undefined;
}

export default TripAttachmentModel;

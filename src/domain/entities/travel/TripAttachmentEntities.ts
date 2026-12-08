// Spec 152: files attached to a booking.
export type AttachmentExtension = "jpg" | "pdf" | "png" | "webp";

export interface AttachmentLimits {
  imageMaxSide: number;
  maxBytes: number;
  maxPerBooking: number;
  quota: AttachmentQuota;
}

export interface AttachmentLink {
  expiresAt: string;
  url: string;
}

export interface AttachmentQuota {
  limitBytes: number;
  usedBytes: number;
  warn: boolean;
}

export interface AttachmentWrite {
  item: BookingAttachment;
  limits: AttachmentLimits;
}

export interface BookingAttachment {
  contentType: string;
  createdAt: string;
  extension: AttachmentExtension;
  height?: number;
  id: string;
  name: string;
  position: number;
  sizeBytes: number;
  // Signed, relative to the API origin; images only.
  thumbUrl?: string;
  uploadedBy?: { id: string; name: string };
  width?: number;
}

export interface BookingAttachments {
  canWrite: boolean;
  items: BookingAttachment[];
  limits: AttachmentLimits;
}

// The file of an upload: `blob` on the web, `uri` on a device.
export interface UploadFile {
  blob?: unknown;
  name: string;
  type: string;
  uri: string;
}

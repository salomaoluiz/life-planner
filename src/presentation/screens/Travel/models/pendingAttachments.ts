import { PickedAttachment } from "@infrastructure/files";

// Spec 152 FR 14: the files picked in the new booking form wait here until the booking exists; the detail that opens
// after saving takes them and uploads them.
const pending = new Map<string, PickedAttachment[]>();

export function setPendingAttachments(
  bookingId: string,
  files: PickedAttachment[],
): void {
  if (files.length > 0) {
    pending.set(bookingId, files);
  }
}

export function takePendingAttachments(bookingId: string): PickedAttachment[] {
  const files = pending.get(bookingId) ?? [];

  pending.delete(bookingId);

  return files;
}

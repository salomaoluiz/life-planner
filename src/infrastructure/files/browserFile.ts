import type { PickedAttachment } from "./types";

// A browser `File` as the attachment the upload takes.
function fromBrowserFile(file: File): PickedAttachment {
  return {
    blob: file,
    name: file.name,
    size: file.size,
    type: file.type || "application/octet-stream",
    uri: URL.createObjectURL(file),
  };
}

export { fromBrowserFile };

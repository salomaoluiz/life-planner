import { PickedAttachment } from "@infrastructure/files";
import { TranslationKeys } from "@presentation/i18n/types";

export type FileKind = "heic" | "image" | "pdf";

export interface FileRefusal {
  key: TranslationKeys;
  params: Record<string, string>;
}

const UNITS = ["B", "KB", "MB", "GB"];

// FR 5/6/7: the checks the app makes before sending (the server checks again by the bytes).
export function checkFile(
  file: Pick<PickedAttachment, "name" | "size" | "type">,
  options: { isWeb: boolean; languageTag: string; maxBytes: number },
): FileRefusal | null {
  const kind = fileKindOf(file);

  if (!kind) {
    return { key: "travel.attachments.error.type", params: {} };
  }
  if (kind === "heic" && options.isWeb) {
    return { key: "travel.attachments.error.heicWeb", params: {} };
  }
  // A photo is reduced before it goes out: its size is checked after that (`checkSize`).
  if (kind === "pdf") {
    return checkSize(file, options);
  }

  return null;
}

export function checkSize(
  file: Pick<PickedAttachment, "name" | "size">,
  options: { languageTag: string; maxBytes: number },
): FileRefusal | null {
  if (file.size > options.maxBytes) {
    return {
      key: "travel.attachments.error.tooLarge",
      params: {
        name: file.name,
        size: formatBytes(options.maxBytes, options.languageTag),
      },
    };
  }

  return null;
}

// FR 19: the display name of a file without its extension; camera photos have no useful name.
export function displayName(fileName: string): string {
  const dot = fileName.lastIndexOf(".");

  return (dot > 0 ? fileName.slice(0, dot) : fileName).slice(0, 120);
}

// What a picked file is, by its content type and its extension (a device may give an empty type).
export function fileKindOf(
  file: Pick<PickedAttachment, "name" | "type">,
): FileKind | null {
  const extension = /\.([a-z0-9]+)$/i.exec(file.name)?.[1]?.toLowerCase();

  if (file.type === "application/pdf" || extension === "pdf") {
    return "pdf";
  }
  if (
    /hei[cf]/i.test(file.type) ||
    extension === "heic" ||
    extension === "heif"
  ) {
    return "heic";
  }
  if (
    ["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
    ["jpeg", "jpg", "png", "webp"].includes(extension ?? "")
  ) {
    return "image";
  }

  return null;
}

// "184 KB", "1,2 MB": one decimal at most, the separator of the language.
export function formatBytes(bytes: number, languageTag: string): string {
  let value = Math.max(0, bytes);
  let unit = 0;

  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024;
    unit += 1;
  }

  const text = new Intl.NumberFormat(languageTag, {
    maximumFractionDigits: unit === 0 || value >= 100 ? 0 : 1,
  }).format(value);

  return `${text} ${UNITS[unit]}`;
}

export function isImageExtension(extension: string): boolean {
  return extension !== "pdf";
}

import * as FileSystem from "expo-file-system";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { Image, Platform } from "react-native";

import type { PickedAttachment } from "./types";

const JPEG_QUALITY = 0.8;
const HEIC_TYPE = /hei[cf]/i;

function isHeic(file: Pick<PickedAttachment, "name" | "type">): boolean {
  return HEIC_TYPE.test(file.type) || /\.hei[cf]$/i.test(file.name);
}

// Web: a HEIC cannot be decoded by the browser; the caller refuses it with a message.
function isUnsupportedOnWeb(file: Pick<PickedAttachment, "name" | "type">) {
  return Platform.OS === "web" && isHeic(file);
}

function jpegName(name: string): string {
  return `${name.replace(/\.[^.]+$/, "")}.jpg`;
}

// FR 6/8: photos go out as JPEG at most `maxSide` px on the longest side (quality 0.8); a HEIC from the file picker is
// converted. PDFs and images that are already small JPEG/PNG/WebP are sent as they are.
async function prepareImage(
  file: PickedAttachment,
  maxSide: number,
): Promise<PickedAttachment> {
  if (!file.type.startsWith("image/")) {
    return file;
  }

  const dimensions =
    file.width && file.height
      ? { height: file.height, width: file.width }
      : await sizeOf(file.uri).catch(() => undefined);
  const tooBig = dimensions
    ? Math.max(dimensions.width, dimensions.height) > maxSide
    : false;

  if (!tooBig && !isHeic(file)) {
    return file;
  }

  const wide = dimensions ? dimensions.width >= dimensions.height : true;
  const context = ImageManipulator.manipulate(file.uri);

  if (tooBig) {
    context.resize(wide ? { width: maxSide } : { height: maxSide });
  }

  const rendered = await context.renderAsync();
  const result = await rendered.saveAsync({
    compress: JPEG_QUALITY,
    format: SaveFormat.JPEG,
  });
  const blob =
    Platform.OS === "web" ? await (await fetch(result.uri)).blob() : undefined;
  const size =
    blob?.size ??
    (await FileSystem.getInfoAsync(result.uri).then((info) =>
      info.exists ? info.size : file.size,
    )) ??
    file.size;

  return {
    blob,
    height: result.height,
    name: jpegName(file.name),
    size,
    type: "image/jpeg",
    uri: result.uri,
    width: result.width,
  };
}

async function sizeOf(uri: string): Promise<{ height: number; width: number }> {
  return new Promise((resolve, reject) => {
    Image.getSize(uri, (width, height) => resolve({ height, width }), reject);
  });
}

export { isHeic, isUnsupportedOnWeb, prepareImage };

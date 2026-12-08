import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { Platform } from "react-native";

import type { PickedAttachment, PickResult } from "./types";

const IMAGE_QUALITY = 0.8;
const WEB_ACCEPT = ".pdf,.jpg,.jpeg,.png,.webp,.heic,.heif";

function fromBrowserFile(file: File): PickedAttachment {
  return {
    blob: file,
    name: file.name,
    size: file.size,
    type: file.type || "application/octet-stream",
    uri: URL.createObjectURL(file),
  };
}

function fromImageAsset(asset: ImagePicker.ImagePickerAsset): PickedAttachment {
  const name = asset.fileName ?? `photo-${Date.now()}.jpg`;

  return {
    blob: asset.file,
    height: asset.height,
    name,
    size: asset.fileSize ?? asset.file?.size ?? 0,
    type: asset.mimeType ?? "image/jpeg",
    uri: asset.uri,
    width: asset.width,
  };
}

// Files of the system picker: PDFs and images.
async function pickDocument(): Promise<PickResult> {
  const result = await DocumentPicker.getDocumentAsync({
    copyToCacheDirectory: true,
    multiple: true,
    type: ["application/pdf", "image/*"],
  });

  if (result.canceled) {
    return { status: "cancelled" };
  }

  return {
    files: result.assets.map((asset) => ({
      blob: asset.file,
      name: asset.name,
      size: asset.size ?? asset.file?.size ?? 0,
      type: asset.mimeType ?? "application/octet-stream",
      uri: asset.uri,
    })),
    status: "ok",
  };
}

// The picker of this platform for "Choose files" (web chooser, device document picker).
async function pickFiles(): Promise<PickResult> {
  return Platform.OS === "web" ? pickFilesWeb() : pickDocument();
}

// Web: the browser file chooser (`<input type="file" multiple>`), without a component in the tree.
async function pickFilesWeb(): Promise<PickResult> {
  return new Promise((resolve) => {
    const input = document.createElement("input");

    input.type = "file";
    input.multiple = true;
    input.accept = WEB_ACCEPT;
    input.onchange = () => {
      const files = Array.from(input.files ?? []);

      resolve(
        files.length === 0
          ? { status: "cancelled" }
          : { files: files.map(fromBrowserFile), status: "ok" },
      );
    };
    input.oncancel = () => resolve({ status: "cancelled" });
    input.click();
  });
}

// Camera: `denied` when the permission is refused (the screen explains how to enable it in the settings).
async function pickFromCamera(): Promise<PickResult> {
  const permission = await ImagePicker.requestCameraPermissionsAsync();

  if (!permission.granted) {
    return { status: "denied" };
  }

  const result = await ImagePicker.launchCameraAsync({
    exif: false,
    mediaTypes: ["images"],
    quality: IMAGE_QUALITY,
  });

  return result.canceled
    ? { status: "cancelled" }
    : { files: result.assets.map(fromImageAsset), status: "ok" };
}

async function pickFromGallery(): Promise<PickResult> {
  const result = await ImagePicker.launchImageLibraryAsync({
    allowsMultipleSelection: true,
    exif: false,
    mediaTypes: ["images"],
    quality: IMAGE_QUALITY,
  });

  return result.canceled
    ? { status: "cancelled" }
    : { files: result.assets.map(fromImageAsset), status: "ok" };
}

export {
  fromBrowserFile,
  pickDocument,
  pickFiles,
  pickFilesWeb,
  pickFromCamera,
  pickFromGallery,
};

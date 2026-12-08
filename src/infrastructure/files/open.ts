import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import * as WebBrowser from "expo-web-browser";
import { Platform } from "react-native";

import { getBaseUrl } from "../api/transport";

// A relative signed URL of the API (`/api/v1/...`) becomes absolute with the API origin.
function absoluteUrl(url: string): string {
  if (/^https?:\/\//.test(url)) {
    return url;
  }

  return `${new URL(getBaseUrl()).origin}${url}`;
}

// Web: the browser downloads the `attachment` link.
function downloadInBrowser(url: string, name: string) {
  const link = document.createElement("a");

  link.href = absoluteUrl(url);
  link.download = name;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// A PDF or a file in the browser viewer (new tab on web) or the system viewer.
async function openFileUrl(url: string): Promise<void> {
  const target = absoluteUrl(url);

  if (Platform.OS === "web") {
    window.open(target, "_blank", "noopener");

    return;
  }

  await WebBrowser.openBrowserAsync(target);
}

function safeName(name: string): string {
  return name.replace(/[^\w.-]+/g, "_");
}

// Mobile: downloads to the cache, opens the share sheet and deletes the file when the sheet closes (FR 17).
async function shareFileUrl(url: string, name: string): Promise<void> {
  const target = `${FileSystem.cacheDirectory}${safeName(name)}`;

  try {
    const { uri } = await FileSystem.downloadAsync(absoluteUrl(url), target);

    await Sharing.shareAsync(uri, { dialogTitle: name });
  } finally {
    await FileSystem.deleteAsync(target, { idempotent: true });
  }
}

export { absoluteUrl, downloadInBrowser, openFileUrl, shareFileUrl };

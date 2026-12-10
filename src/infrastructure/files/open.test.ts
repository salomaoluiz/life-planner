import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import * as WebBrowser from "expo-web-browser";
import { Platform } from "react-native";

import {
  absoluteUrl,
  downloadInBrowser,
  openFileUrl,
  shareFileUrl,
} from "./open";

jest.mock("expo-file-system", () => ({
  cacheDirectory: "file:///cache/",
  deleteAsync: jest.fn(),
  downloadAsync: jest.fn(),
}));
jest.mock("expo-sharing", () => ({ shareAsync: jest.fn() }));
jest.mock("expo-web-browser", () => ({ openBrowserAsync: jest.fn() }));

process.env.EXPO_PUBLIC_API_URL = "http://api.test/api";
const originalOS = Platform.OS;

afterEach(() => {
  Platform.OS = originalOS;
  jest.restoreAllMocks();
  jest.clearAllMocks();
});

describe("absoluteUrl", () => {
  it("SHOULD prefix the API origin to a relative signed URL", () => {
    expect(absoluteUrl("/api/v1/x?sig=1")).toBe(
      "http://api.test/api/v1/x?sig=1",
    );
    expect(absoluteUrl("https://cdn.test/x")).toBe("https://cdn.test/x");
  });
});

describe("openFileUrl", () => {
  it("SHOULD open a new tab on the web AND the system viewer on a device", async () => {
    const open = jest.fn();

    global.window = { open } as never;
    Platform.OS = "web";
    await openFileUrl("/api/v1/x");
    expect(open).toHaveBeenCalledWith(
      "http://api.test/api/v1/x",
      "_blank",
      "noopener",
    );

    Platform.OS = "android";
    await openFileUrl("/api/v1/x");
    expect(WebBrowser.openBrowserAsync).toHaveBeenCalledWith(
      "http://api.test/api/v1/x",
    );
  });
});

describe("downloadInBrowser", () => {
  it("SHOULD click a download link", () => {
    const click = jest.fn();
    const link = { click } as unknown as HTMLAnchorElement;
    const body = { appendChild: jest.fn(), removeChild: jest.fn() };

    Object.defineProperty(global, "document", {
      configurable: true,
      value: { body, createElement: jest.fn().mockReturnValue(link) },
    });

    downloadInBrowser("/api/v1/x", "Voucher.pdf");

    expect(link.download).toBe("Voucher.pdf");
    expect(click).toHaveBeenCalled();
  });
});

describe("shareFileUrl", () => {
  it("SHOULD download to the cache, share AND delete the file", async () => {
    jest
      .mocked(FileSystem.downloadAsync)
      .mockResolvedValue({ uri: "file:///cache/Ingresso_1.pdf" } as never);

    await shareFileUrl("/api/v1/x", "Ingresso 1.pdf");

    expect(FileSystem.downloadAsync).toHaveBeenCalledWith(
      "http://api.test/api/v1/x",
      "file:///cache/Ingresso_1.pdf",
    );
    expect(Sharing.shareAsync).toHaveBeenCalledWith(
      "file:///cache/Ingresso_1.pdf",
      expect.anything(),
    );
    expect(FileSystem.deleteAsync).toHaveBeenCalledWith(
      "file:///cache/Ingresso_1.pdf",
      { idempotent: true },
    );
  });

  it("SHOULD delete the file even WHEN the share fails", async () => {
    jest
      .mocked(FileSystem.downloadAsync)
      .mockResolvedValue({ uri: "u" } as never);
    jest.mocked(Sharing.shareAsync).mockRejectedValue(new Error("x"));

    await expect(shareFileUrl("/x", "a.pdf")).rejects.toThrow("x");
    expect(FileSystem.deleteAsync).toHaveBeenCalled();
  });
});

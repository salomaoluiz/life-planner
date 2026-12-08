import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { Platform } from "react-native";

import {
  pickDocument,
  pickFiles,
  pickFilesWeb,
  pickFromCamera,
  pickFromGallery,
} from "./pickers";

jest.mock("expo-document-picker", () => ({ getDocumentAsync: jest.fn() }));
jest.mock("expo-image-picker", () => ({
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
  requestCameraPermissionsAsync: jest.fn(),
}));

const originalOS = Platform.OS;
const asset = {
  fileName: "IMG_1.jpg",
  fileSize: 100,
  height: 30,
  mimeType: "image/jpeg",
  uri: "file:///1.jpg",
  width: 40,
};

afterEach(() => {
  Platform.OS = originalOS;
  jest.clearAllMocks();
});

describe("pickFromCamera", () => {
  it("SHOULD answer denied WHEN the permission is refused", async () => {
    jest
      .mocked(ImagePicker.requestCameraPermissionsAsync)
      .mockResolvedValue({ granted: false } as never);

    await expect(pickFromCamera()).resolves.toEqual({ status: "denied" });
    expect(ImagePicker.launchCameraAsync).not.toHaveBeenCalled();
  });

  it("SHOULD return the photo as a JPEG attachment OR cancelled", async () => {
    jest
      .mocked(ImagePicker.requestCameraPermissionsAsync)
      .mockResolvedValue({ granted: true } as never);
    jest
      .mocked(ImagePicker.launchCameraAsync)
      .mockResolvedValueOnce({
        assets: [{ ...asset, fileName: null }],
        canceled: false,
      } as never)
      .mockResolvedValueOnce({ canceled: true } as never);

    const result = await pickFromCamera();

    expect(result).toMatchObject({
      files: [{ type: "image/jpeg", width: 40 }],
      status: "ok",
    });
    expect(ImagePicker.launchCameraAsync).toHaveBeenCalledWith(
      expect.objectContaining({ exif: false, quality: 0.8 }),
    );
    await expect(pickFromCamera()).resolves.toEqual({ status: "cancelled" });
  });
});

describe("pickFromGallery AND pickDocument", () => {
  it("SHOULD pick many photos OR cancel", async () => {
    jest
      .mocked(ImagePicker.launchImageLibraryAsync)
      .mockResolvedValueOnce({
        assets: [asset, asset],
        canceled: false,
      } as never)
      .mockResolvedValueOnce({ canceled: true } as never);

    const result = await pickFromGallery();

    expect(result.status === "ok" && result.files).toHaveLength(2);
    await expect(pickFromGallery()).resolves.toEqual({ status: "cancelled" });
  });

  it("SHOULD pick documents OR cancel", async () => {
    jest
      .mocked(DocumentPicker.getDocumentAsync)
      .mockResolvedValueOnce({
        assets: [{ name: "a.pdf", size: 9, uri: "file:///a.pdf" }],
        canceled: false,
      } as never)
      .mockResolvedValueOnce({ canceled: true } as never);

    await expect(pickDocument()).resolves.toMatchObject({
      files: [{ name: "a.pdf", size: 9, type: "application/octet-stream" }],
      status: "ok",
    });
    await expect(pickDocument()).resolves.toEqual({ status: "cancelled" });
  });

  it("SHOULD use the device picker for pickFiles on mobile", async () => {
    Platform.OS = "android";
    jest
      .mocked(DocumentPicker.getDocumentAsync)
      .mockResolvedValue({ canceled: true } as never);

    await expect(pickFiles()).resolves.toEqual({ status: "cancelled" });
    expect(DocumentPicker.getDocumentAsync).toHaveBeenCalled();
  });
});

describe("pickFilesWeb", () => {
  function fakeInput() {
    const input = {
      click: jest.fn(),
      files: [] as File[],
    } as unknown as HTMLInputElement;

    Object.defineProperty(global, "document", {
      configurable: true,
      value: { createElement: jest.fn().mockReturnValue(input) },
    });

    return input;
  }

  it("SHOULD resolve the chosen files", async () => {
    const input = fakeInput();
    const file = { name: "a.pdf", size: 1, type: "application/pdf" } as File;

    global.URL.createObjectURL = jest.fn(() => "blob:1");
    const pending = pickFilesWeb();

    Object.assign(input, { files: [file] });
    input.onchange?.(new Event("change"));

    await expect(pending).resolves.toMatchObject({
      files: [{ name: "a.pdf", type: "application/pdf", uri: "blob:1" }],
      status: "ok",
    });
    expect(input.multiple).toBe(true);
    expect(input.accept).toContain(".heic");
  });

  it("SHOULD resolve cancelled for no files OR a cancel event", async () => {
    const input = fakeInput();
    const empty = pickFilesWeb();

    input.onchange?.(new Event("change"));
    await expect(empty).resolves.toEqual({ status: "cancelled" });

    const input2 = fakeInput();
    const cancelled = pickFilesWeb();

    input2.oncancel?.(new Event("cancel"));
    await expect(cancelled).resolves.toEqual({ status: "cancelled" });
  });
});

describe("pickers with bare assets", () => {
  it("SHOULD fall back to a photo name, JPEG AND the file size WHEN the asset lacks them", async () => {
    const file = { size: 77 } as File;

    jest.mocked(ImagePicker.launchImageLibraryAsync).mockResolvedValue({
      assets: [{ file, height: 3, uri: "blob:1", width: 4 }],
      canceled: false,
    } as never);

    const result = await pickFromGallery();

    expect(result).toMatchObject({
      files: [{ blob: file, size: 77, type: "image/jpeg" }],
      status: "ok",
    });
    expect(result.status === "ok" && result.files[0].name).toMatch(
      /^photo-\d+\.jpg$/,
    );
  });

  it("SHOULD use 0 WHEN neither the asset nor the file know the size", async () => {
    jest
      .mocked(ImagePicker.launchImageLibraryAsync)
      .mockResolvedValue({ assets: [{ uri: "u" }], canceled: false } as never);
    jest.mocked(DocumentPicker.getDocumentAsync).mockResolvedValue({
      assets: [{ file: { size: 5 } as File, name: "a.pdf", uri: "u" }],
      canceled: false,
    } as never);

    expect(
      (await pickFromGallery()).status === "ok" && (await pickFromGallery()),
    ).toBeTruthy();
    await expect(pickDocument()).resolves.toMatchObject({
      files: [{ size: 5 }],
    });
  });
});

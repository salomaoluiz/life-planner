import * as FileSystem from "expo-file-system";
import { Image, Platform } from "react-native";

import { isHeic, isUnsupportedOnWeb, prepareImage } from "./prepare";

jest.mock("expo-file-system", () => ({ getInfoAsync: jest.fn() }));
const mockResize = jest.fn();
const mockSaveAsync = jest.fn();
const mockManipulate = jest.fn();

jest.mock("expo-image-manipulator", () => ({
  ImageManipulator: { manipulate: (uri: string) => mockManipulate(uri) },
  SaveFormat: { JPEG: "jpeg" },
}));

const originalOS = Platform.OS;
const photo = {
  height: 3000,
  name: "IMG_1.png",
  size: 5_000_000,
  type: "image/png",
  uri: "file:///1.png",
  width: 4000,
};

beforeEach(() => {
  Platform.OS = "android";
  mockSaveAsync.mockResolvedValue({
    height: 1800,
    uri: "file:///out.jpg",
    width: 2400,
  });
  mockManipulate.mockReturnValue({
    renderAsync: async () => ({ saveAsync: mockSaveAsync }),
    resize: mockResize,
  });
  jest
    .mocked(FileSystem.getInfoAsync)
    .mockResolvedValue({ exists: true, size: 400_000 } as never);
});
afterEach(() => {
  Platform.OS = originalOS;
  jest.clearAllMocks();
});

describe("prepareImage", () => {
  it("SHOULD resize a big photo to the max side as JPEG quality 0.8", async () => {
    const result = await prepareImage(photo, 2400);

    expect(mockManipulate).toHaveBeenCalledWith(photo.uri);
    expect(mockResize).toHaveBeenCalledWith({ width: 2400 });
    expect(mockSaveAsync).toHaveBeenCalledWith({
      compress: 0.8,
      format: "jpeg",
    });
    expect(result).toMatchObject({
      height: 1800,
      name: "IMG_1.jpg",
      size: 400_000,
      type: "image/jpeg",
      width: 2400,
    });
  });

  it("SHOULD resize a portrait photo by its height", async () => {
    await prepareImage({ ...photo, height: 4000, width: 3000 }, 2400);

    expect(mockResize).toHaveBeenCalledWith({ height: 2400 });
  });

  it("SHOULD keep a small image AND a PDF as they are", async () => {
    const small = { ...photo, height: 300, width: 400 };
    const pdf = { ...photo, name: "a.pdf", type: "application/pdf" };

    await expect(prepareImage(small, 2400)).resolves.toBe(small);
    await expect(prepareImage(pdf, 2400)).resolves.toBe(pdf);
    expect(mockManipulate).not.toHaveBeenCalled();
  });

  it("SHOULD convert a HEIC to JPEG without resizing WHEN it is small", async () => {
    await prepareImage(
      { ...photo, height: 300, name: "a.HEIC", type: "image/heic", width: 400 },
      2400,
    );

    expect(mockManipulate).toHaveBeenCalledWith(photo.uri);
    expect(mockResize).not.toHaveBeenCalled();
  });

  it("SHOULD read the size of the file WHEN the picker gave none", async () => {
    jest
      .spyOn(Image, "getSize")
      .mockImplementation(((
        _uri: string,
        success: (width: number, height: number) => void,
      ) => success(5000, 4000)) as never);

    await prepareImage({ ...photo, height: undefined, width: undefined }, 2400);

    expect(mockManipulate).toHaveBeenCalled();
  });

  it("SHOULD read the converted file as a blob on the web", async () => {
    Platform.OS = "web";
    global.fetch = jest.fn().mockResolvedValue({
      blob: async () => new Blob(["abc"]),
    }) as never;

    await expect(prepareImage(photo, 2400)).resolves.toMatchObject({ size: 3 });
  });
});

describe("isHeic AND isUnsupportedOnWeb", () => {
  it("SHOULD detect a HEIC by type or extension AND refuse it only on the web", () => {
    expect(isHeic({ name: "a.heic", type: "" })).toBe(true);
    expect(isHeic({ name: "a.jpg", type: "image/heif" })).toBe(true);
    expect(isHeic({ name: "a.jpg", type: "image/jpeg" })).toBe(false);
    expect(isUnsupportedOnWeb({ name: "a.heic", type: "" })).toBe(false);
    Platform.OS = "web";
    expect(isUnsupportedOnWeb({ name: "a.heic", type: "" })).toBe(true);
  });
});

describe("prepareImage without dimensions", () => {
  it("SHOULD send the file as it is WHEN its size cannot be read AND it is not a HEIC", async () => {
    jest
      .spyOn(Image, "getSize")
      .mockImplementation(((
        _uri: string,
        _success: unknown,
        failure: (error: Error) => void,
      ) => failure(new Error("x"))) as never);

    const file = { ...photo, height: undefined, width: undefined };

    await expect(prepareImage(file, 2400)).resolves.toBe(file);
    expect(mockManipulate).not.toHaveBeenCalled();
  });
});

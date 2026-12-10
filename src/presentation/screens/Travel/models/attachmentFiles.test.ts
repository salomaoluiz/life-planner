import {
  checkFile,
  checkSize,
  displayName,
  fileKindOf,
  formatBytes,
  isImageExtension,
} from "./attachmentFiles";

const options = {
  isWeb: false,
  languageTag: "en-US",
  maxBytes: 15 * 1024 * 1024,
};

describe("formatBytes", () => {
  it.each([
    [0, "0 B"],
    [900, "900 B"],
    [188416, "184 KB"],
    [1258291, "1.2 MB"],
    [15 * 1024 * 1024, "15 MB"],
    [3 * 1024 ** 3, "3 GB"],
  ])("SHOULD format %s as %s", (bytes, text) => {
    expect(formatBytes(bytes, "en-US")).toBe(text);
  });

  it("SHOULD use the decimal separator of the language", () => {
    expect(formatBytes(1258291, "pt-BR")).toBe("1,2 MB");
  });
});

describe("fileKindOf", () => {
  it.each([
    [{ name: "a.pdf", type: "" }, "pdf"],
    [{ name: "a", type: "application/pdf" }, "pdf"],
    [{ name: "a.HEIC", type: "" }, "heic"],
    [{ name: "a", type: "image/heif" }, "heic"],
    [{ name: "a.jpeg", type: "" }, "image"],
    [{ name: "a", type: "image/webp" }, "image"],
    [{ name: "a.exe", type: "application/octet-stream" }, null],
  ])("SHOULD classify %p as %s", (file, kind) => {
    expect(fileKindOf(file)).toBe(kind);
  });
});

describe("checkFile AND checkSize", () => {
  it("SHOULD refuse a type that is not allowed", () => {
    expect(checkFile({ name: "a.exe", size: 1, type: "" }, options)?.key).toBe(
      "travel.attachments.error.type",
    );
  });

  it("SHOULD refuse a HEIC only on the web", () => {
    const heic = { name: "a.heic", size: 1, type: "image/heic" };

    expect(checkFile(heic, options)).toBeNull();
    expect(checkFile(heic, { ...options, isWeb: true })?.key).toBe(
      "travel.attachments.error.heicWeb",
    );
  });

  it("SHOULD refuse a PDF over the limit with the size in the message AND leave photos for after the reduction", () => {
    const big = 16 * 1024 * 1024;

    expect(
      checkFile({ name: "a.pdf", size: big, type: "application/pdf" }, options),
    ).toEqual({
      key: "travel.attachments.error.tooLarge",
      params: { name: "a.pdf", size: "15 MB" },
    });
    expect(
      checkFile({ name: "a.jpg", size: big, type: "image/jpeg" }, options),
    ).toBeNull();
    expect(checkSize({ name: "a.jpg", size: big }, options)?.key).toBe(
      "travel.attachments.error.tooLarge",
    );
    expect(checkSize({ name: "a.jpg", size: 1 }, options)).toBeNull();
  });
});

describe("displayName AND isImageExtension", () => {
  it("SHOULD drop the extension AND cut to 120 characters", () => {
    expect(displayName("IMG_4821.jpg")).toBe("IMG_4821");
    expect(displayName("noext")).toBe("noext");
    expect(displayName(`${"x".repeat(200)}.png`)).toHaveLength(120);
    expect(isImageExtension("pdf")).toBe(false);
    expect(isImageExtension("webp")).toBe(true);
  });
});

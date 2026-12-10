import { ConnectivityError } from "@domain/entities/errors";

import { sendUpload } from "./upload";

process.env.EXPO_PUBLIC_API_URL = "http://api.test/api";

class FakeXhr {
  static last: FakeXhr;
  onabort?: () => void;
  abort = jest.fn(() => this.onabort?.());
  headers: Record<string, string> = {};
  method = "";
  onerror?: () => void;
  onload?: () => void;
  ontimeout?: () => void;
  responseText = "";
  sent?: FormData;
  status = 0;
  timeout = 0;
  upload: { onprogress?: (event: unknown) => void } = {};
  url = "";
  open(method: string, url: string) {
    this.method = method;
    this.url = url;
    FakeXhr.last = this;
  }
  send(body: FormData) {
    this.sent = body;
  }
  setRequestHeader(name: string, value: string) {
    this.headers[name] = value;
  }
}

beforeEach(() => {
  (global as unknown as { XMLHttpRequest: unknown }).XMLHttpRequest = FakeXhr;
});

describe("sendUpload", () => {
  it("SHOULD post the file and the fields with the token AND report progress", async () => {
    const progress = jest.fn();
    const blob = new Blob(["x"], { type: "application/pdf" });
    const pending = sendUpload(
      "/v1/travel/bookings/b-1/attachments",
      { blob, name: "a.pdf", type: "application/pdf", uri: "blob:1" },
      "token-1",
      { fields: { name: "Voucher" }, onProgress: progress },
    );
    const xhr = FakeXhr.last;

    xhr.upload.onprogress?.({ lengthComputable: true, loaded: 5, total: 10 });
    xhr.upload.onprogress?.({ lengthComputable: false, loaded: 0, total: 0 });
    xhr.status = 201;
    xhr.responseText = JSON.stringify({ item: { id: "a" } });
    xhr.onload?.();

    await expect(pending).resolves.toMatchObject({
      json: { item: { id: "a" } },
      status: 201,
    });
    expect(xhr.method).toBe("POST");
    expect(xhr.url).toBe(
      "http://api.test/api/v1/travel/bookings/b-1/attachments",
    );
    expect(xhr.headers.Authorization).toBe("Bearer token-1");
    expect(xhr.sent?.get("name")).toBe("Voucher");
    expect(xhr.sent?.get("file")).toBeInstanceOf(Blob);
    expect(progress).toHaveBeenCalledTimes(1);
    expect(progress).toHaveBeenCalledWith(50);
  });

  it("SHOULD send a device file part AND no Authorization without a token", async () => {
    const pending = sendUpload(
      "/x",
      { name: "a.jpg", type: "image/jpeg", uri: "file:///a.jpg" },
      null,
    );
    const xhr = FakeXhr.last;

    xhr.status = 400;
    xhr.responseText = "not json";
    xhr.onload?.();

    await expect(pending).resolves.toMatchObject({
      json: undefined,
      status: 400,
    });
    expect(xhr.headers.Authorization).toBeUndefined();
  });

  it("SHOULD fail with a ConnectivityError on a network error, a timeout AND an abort", async () => {
    const controller = new AbortController();
    const file = { name: "a", type: "a/b", uri: "u" };

    for (const event of ["onerror", "ontimeout"] as const) {
      const pending = sendUpload("/x", file, null);

      FakeXhr.last[event]?.();
      await expect(pending).rejects.toBeInstanceOf(ConnectivityError);
    }

    const aborted = sendUpload("/x", file, null, { signal: controller.signal });

    controller.abort();
    await expect(aborted).rejects.toBeInstanceOf(ConnectivityError);
  });

  it("SHOULD answer undefined json for an empty body AND tolerate a missing responseText", async () => {
    const empty = sendUpload("/x", { name: "a", type: "a/b", uri: "u" }, null);

    FakeXhr.last.status = 204;
    FakeXhr.last.responseText = "";
    FakeXhr.last.onload?.();
    await expect(empty).resolves.toMatchObject({
      json: undefined,
      status: 204,
    });

    const none = sendUpload("/x", { name: "a", type: "a/b", uri: "u" }, null);

    FakeXhr.last.status = 200;
    (FakeXhr.last as unknown as { responseText?: string }).responseText =
      undefined;
    FakeXhr.last.onload?.();
    await expect(none).resolves.toMatchObject({ text: "" });
  });
});

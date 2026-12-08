import { ConnectivityError } from "@domain/entities/errors";

import { getBaseUrl, type SendResult } from "./transport";

// Spec 152: one file, multipart. `blob` is a browser `File`/`Blob`; native passes the `uri` of a local file (React
// Native's FormData reads it).
interface UploadFile {
  blob?: Blob;
  name: string;
  type: string;
  uri: string;
}
interface UploadOptions {
  // Extra text fields of the form (the optional `name`).
  fields?: Record<string, string>;
  // 0-100, while the bytes go out.
  onProgress?: (percent: number) => void;
  signal?: AbortSignal;
}

// XHR (not `fetch`) on every platform: it is the one that reports upload progress. A longer timeout than the other
// writes: a 15 MB file on a slow network.
const UPLOAD_TIMEOUT_MS = 120_000;

function buildForm(file: UploadFile, fields: Record<string, string> = {}) {
  const form = new FormData();

  if (file.blob) {
    form.append("file", file.blob, file.name);
  } else {
    // React Native reads `{ uri, name, type }` as a file part.
    form.append("file", {
      name: file.name,
      type: file.type,
      uri: file.uri,
    } as unknown as Blob);
  }

  for (const [key, value] of Object.entries(fields)) {
    form.append(key, value);
  }

  return form;
}

function parseJson(text: string): Record<string, unknown> | undefined {
  try {
    return text ? (JSON.parse(text) as Record<string, unknown>) : undefined;
  } catch {
    return undefined;
  }
}

async function sendUpload(
  path: string,
  file: UploadFile,
  token: null | string,
  options: UploadOptions = {},
): Promise<SendResult> {
  const baseUrl = getBaseUrl();

  return new Promise<SendResult>((resolve, reject) => {
    const request = new XMLHttpRequest();

    request.open("POST", `${baseUrl}${path}`);
    request.timeout = UPLOAD_TIMEOUT_MS;
    request.setRequestHeader("Accept", "application/json");

    if (token) {
      request.setRequestHeader("Authorization", `Bearer ${token}`);
    }

    request.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        options.onProgress?.(Math.round((event.loaded / event.total) * 100));
      }
    };
    request.onload = () => {
      const text = request.responseText ?? "";

      resolve({ json: parseJson(text), status: request.status, text });
    };
    request.onerror = () => reject(new ConnectivityError());
    request.ontimeout = () => reject(new ConnectivityError());
    request.onabort = () => reject(new ConnectivityError());
    options.signal?.addEventListener("abort", () => request.abort());

    request.send(buildForm(file, options.fields));
  });
}

export type { UploadFile, UploadOptions };
export { sendUpload };

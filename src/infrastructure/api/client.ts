import {
  ApiBusinessError,
  GenericError,
  UserNotLoggedError,
} from "@domain/entities/errors";
import { tokenStorage } from "@infrastructure/token";

import * as refresh from "./refresh";
import * as session from "./session";
import { getBaseUrl, type Method, send, type SendResult } from "./transport";
import { sendUpload, type UploadFile, type UploadOptions } from "./upload";

const ID_SEGMENT =
  /^(\d+|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;
const INVITE_TOKEN_SEGMENT = /(\/family-invites\/)[^/?#]+/;

async function execute(
  method: Method,
  path: string,
  body?: unknown,
  retried = false,
  headers?: Record<string, string>,
): Promise<SendResult> {
  getBaseUrl(); // fail fast on a missing config, before touching storage
  // Auth endpoints are public: never send a (possibly stale) token to them.
  const token = path.startsWith("/v1/auth/")
    ? null
    : await tokenStorage.getToken();
  const result = await send(method, path, body, token, headers);
  const { status } = result;

  if (status >= 200 && status < 300) {
    return result;
  }

  // Spec 129: a conditional GET (`If-None-Match` sent by the caller) answers 304 when nothing changed.
  if (status === 304 && headers?.["If-None-Match"]) {
    return result;
  }

  if (status === 401 && token) {
    // May throw ConnectivityError/GenericError: the original request then fails with that error
    // and the tokens are kept (being offline must not log the user out).
    if (!retried && (await refresh.refreshAccessToken(token))) {
      return execute(method, path, body, true, headers);
    }
    await session.handleSessionExpired(token);
    throw new UserNotLoggedError();
  }

  throw failure(method, path, result);
}

// What a non-2xx answer becomes: a `GenericError` for a server failure, an `ApiBusinessError` for a refusal.
function failure(method: Method, path: string, result: SendResult): Error {
  const { json, status } = result;

  if (status >= 500 || status < 400) {
    const error = new GenericError();
    const route = routeTemplate(path);
    // Spec 106: a title and a fingerprint per route, so two ids of one route are one issue.
    error.message = `HTTP ${status} ${method} ${route}`;
    // Never include the request/response body: it can hold credentials or personal data.
    error.addContext({
      fingerprint: ["api", method, route, status],
      method,
      path: redactPath(path),
      statusCode: status,
    });

    return error;
  }

  const message =
    typeof json?.message === "string" ? json.message : "Request failed";

  return new ApiBusinessError(
    message,
    status,
    numericDetails(json),
    json ?? {},
    method,
  );
}

// Only the numeric fields of an error body (counts); text could hold personal data.
function numericDetails(json?: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(json ?? {}).filter(([, value]) => typeof value === "number"),
  ) as Record<string, number>;
}

// The invite token is a secret that travels in the URL path: keep it out of error contexts.
function redactPath(path: string) {
  return path.replace(INVITE_TOKEN_SEGMENT, "$1:token");
}

// `/v1/finance/transactions/<uuid>?q=x` → `/v1/finance/transactions/:id`: no query string, no ids, no secrets.
function routeTemplate(path: string) {
  return redactPath(path.split(/[?#]/)[0])
    .split("/")
    .map((segment) => (ID_SEGMENT.test(segment) ? ":id" : segment))
    .join("/");
}

// Identical GETs in flight at the same time share one request (e.g. a list and the month summary asking for the
// same month). Only while in flight: nothing is cached once it settles.
const inFlightGets = new Map<string, Promise<unknown>>();

async function request<T>(
  method: Method,
  path: string,
  body?: unknown,
  headers?: Record<string, string>,
): Promise<T> {
  if (method === "GET") {
    return (await execute(method, path, body)).json as T;
  }
  // A write changes what a GET returns: one sent after it must never join a GET that started before it.
  inFlightGets.clear();
  try {
    return (await execute(method, path, body, false, headers)).json as T;
  } finally {
    inFlightGets.clear();
  }
}

async function sharedGet<T>(path: string): Promise<T> {
  const running = inFlightGets.get(path);

  if (running) {
    return running as Promise<T>;
  }

  const sent: Promise<T> = request<T>("GET", path).finally(() => {
    // A write may have cleared the map and a newer GET taken the slot: only remove our own entry.
    if (inFlightGets.get(path) === sent) {
      inFlightGets.delete(path);
    }
  });

  inFlightGets.set(path, sent);

  return sent;
}

// Spec 152: a multipart upload with progress; the same auth refresh and error mapping as the JSON calls.
async function upload<T>(
  path: string,
  file: UploadFile,
  options?: UploadOptions,
  retried = false,
): Promise<T> {
  getBaseUrl();

  const token = await tokenStorage.getToken();
  const result = await sendUpload(path, file, token, options);

  if (result.status >= 200 && result.status < 300) {
    inFlightGets.clear();

    return result.json as T;
  }

  if (result.status === 401 && token) {
    if (!retried && (await refresh.refreshAccessToken(token))) {
      return upload<T>(path, file, options, true);
    }
    await session.handleSessionExpired(token);
    throw new UserNotLoggedError();
  }

  throw failure("POST", path, result);
}

const api = {
  delete: async <T>(
    path: string,
    body?: unknown,
    headers?: Record<string, string>,
  ) => request<T>("DELETE", path, body, headers),
  get: async <T>(path: string) => sharedGet<T>(path),
  // A text response (the CSV export, spec 047) with the attachment filename the API chose.
  // Spec 129: revalidates a stored copy. 304 → `notModified`; 2xx → the body and its new etag.
  getConditional: async <T>(path: string, etag?: string) => {
    const {
      etag: nextEtag,
      json,
      status,
    } = await execute(
      "GET",
      path,
      undefined,
      false,
      etag ? { "If-None-Match": etag } : undefined,
    );

    return status === 304
      ? { notModified: true as const }
      : { etag: nextEtag, json: json as T, notModified: false as const };
  },
  getText: async (path: string) => {
    const { filename, text } = await execute("GET", path);

    return { filename, text };
  },
  patch: async <T>(path: string, body?: unknown) =>
    request<T>("PATCH", path, body),
  // `headers`: extra request headers (the `Idempotency-Key` of a queued write, spec 117).
  post: async <T>(
    path: string,
    body?: unknown,
    headers?: Record<string, string>,
  ) => request<T>("POST", path, body, headers),
  put: async <T>(
    path: string,
    body?: unknown,
    headers?: Record<string, string>,
  ) => request<T>("PUT", path, body, headers),
  upload,
};

export { api };

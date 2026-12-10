import {
  ApiBusinessError,
  GenericError,
  UserNotLoggedError,
} from "@domain/entities/errors";
import { tokenStorage } from "@infrastructure/token";

import { api } from "./client";
import * as refresh from "./refresh";
import * as session from "./session";
import * as upload from "./upload";

jest.mock("@infrastructure/token", () => ({
  tokenStorage: { getToken: jest.fn() },
}));
jest.mock("./upload", () => ({ sendUpload: jest.fn() }));

process.env.EXPO_PUBLIC_API_URL = "http://api.test/api";

const file = { name: "a.pdf", type: "application/pdf", uri: "u" };
const sendUpload = jest.mocked(upload.sendUpload);

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(tokenStorage.getToken).mockResolvedValue("jwt");
  jest.spyOn(session, "handleSessionExpired").mockResolvedValue();
});

describe("api.upload", () => {
  it("SHOULD return the JSON of a 201", async () => {
    sendUpload.mockResolvedValue({
      json: { item: { id: "a" } },
      status: 201,
      text: "",
    });

    await expect(
      api.upload("/v1/x", file, { fields: { name: "n" } }),
    ).resolves.toEqual({
      item: { id: "a" },
    });
    expect(sendUpload).toHaveBeenCalledWith("/v1/x", file, "jwt", {
      fields: { name: "n" },
    });
  });

  it("SHOULD map a refusal to ApiBusinessError with the numeric details AND a 5xx to GenericError", async () => {
    sendUpload.mockResolvedValueOnce({
      json: { code: "ATTACHMENT_TOO_LARGE", maxBytes: 5, message: "big" },
      status: 413,
      text: "",
    });

    await expect(api.upload("/v1/x", file)).rejects.toMatchObject({
      body: { code: "ATTACHMENT_TOO_LARGE" },
      details: { maxBytes: 5 },
      statusCode: 413,
    });
    await expect(
      (async () => {
        sendUpload.mockResolvedValueOnce({
          json: { message: "x" },
          status: 422,
          text: "",
        });

        return api.upload("/v1/x", file);
      })(),
    ).rejects.toBeInstanceOf(ApiBusinessError);

    sendUpload.mockResolvedValueOnce({
      json: undefined,
      status: 500,
      text: "",
    });
    await expect(api.upload("/v1/x", file)).rejects.toBeInstanceOf(
      GenericError,
    );
  });

  it("SHOULD refresh the token on a 401 and send again ONCE", async () => {
    jest.spyOn(refresh, "refreshAccessToken").mockResolvedValue("new");
    sendUpload
      .mockResolvedValueOnce({ json: undefined, status: 401, text: "" })
      .mockResolvedValueOnce({ json: { ok: true }, status: 201, text: "" });

    await expect(api.upload("/v1/x", file)).resolves.toEqual({ ok: true });
    expect(sendUpload).toHaveBeenCalledTimes(2);
  });

  it("SHOULD end the session WHEN the refresh fails", async () => {
    jest.spyOn(refresh, "refreshAccessToken").mockResolvedValue(null);
    sendUpload.mockResolvedValue({ json: undefined, status: 401, text: "" });

    await expect(api.upload("/v1/x", file)).rejects.toBeInstanceOf(
      UserNotLoggedError,
    );
    expect(session.handleSessionExpired).toHaveBeenCalledWith("jwt");
  });
});

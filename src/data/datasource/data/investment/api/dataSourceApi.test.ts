import { ApiBusinessError, QuoteRefreshTooSoon } from "@domain/entities/errors";
import { api } from "@infrastructure/api";

import investmentApi from "./index";

jest.mock("@infrastructure/api", () => ({
  api: {
    delete: jest.fn(),
    get: jest.fn(),
    patch: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
  },
}));

const apiSources = {
  kinds: [
    {
      chain: ["YAHOO", "BRAPI"],
      kind: "QUOTE_INTRADAY",
      lastAnsweredAt: "2026-11-30T16:05:00Z",
      lastProvider: "YAHOO",
      market: "B3",
    },
  ],
  month: "2026-11",
  providers: [
    {
      calls: 870,
      jobSharePercent: 85,
      lastError: null,
      lastErrorAt: null,
      lastSuccessAt: "2026-11-30T14:02:00Z",
      limit: 1000,
      official: true,
      provider: "BRAPI",
      serves: ["QUOTE_CLOSE", "SEARCH"],
      status: "RESERVED",
    },
  ],
  resetsOn: "2026-12-01",
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe("getDataSources (spec 132)", () => {
  it("SHOULD read the providers AND the chain of each kind", async () => {
    jest.mocked(api.get).mockResolvedValueOnce(apiSources);

    const sources = await investmentApi.getDataSources();

    expect(api.get).toHaveBeenCalledWith("/v1/investments/data-sources");
    expect(sources).toEqual(apiSources);
  });

  it("SHOULD default missing values AND wrap a failure", async () => {
    jest.mocked(api.get).mockResolvedValueOnce({
      month: "2026-11",
      providers: [{ provider: "YAHOO", status: "STANDBY" }],
      resetsOn: "2026-12-01",
    });

    const sources = await investmentApi.getDataSources();

    expect(sources.kinds).toEqual([]);
    expect(sources.providers[0]).toMatchObject({
      calls: 0,
      jobSharePercent: null,
      lastError: null,
      limit: null,
      official: false,
      serves: [],
    });

    jest.mocked(api.get).mockRejectedValueOnce(new Error("down"));
    await expect(investmentApi.getDataSources()).rejects.toBeDefined();
  });
});

describe("testDataSource (spec 132)", () => {
  it("SHOULD post to the provider path AND map ok, latency AND error", async () => {
    jest
      .mocked(api.post)
      .mockResolvedValueOnce({ error: null, latencyMs: 412, ok: true });

    expect(await investmentApi.testDataSource("YAHOO")).toEqual({
      error: null,
      latencyMs: 412,
      ok: true,
    });
    expect(api.post).toHaveBeenCalledWith(
      "/v1/investments/data-sources/YAHOO/test",
      {},
    );

    jest.mocked(api.post).mockResolvedValueOnce({});

    expect(await investmentApi.testDataSource("B3")).toEqual({
      error: null,
      latencyMs: 0,
      ok: false,
    });
  });

  it("SHOULD map the 429 REFRESH_TOO_SOON AND wrap other failures", async () => {
    jest
      .mocked(api.post)
      .mockRejectedValueOnce(
        new ApiBusinessError(
          "tested a moment ago",
          429,
          {},
          { code: "REFRESH_TOO_SOON", retryAfterSeconds: 40 },
        ),
      );

    await expect(investmentApi.testDataSource("YAHOO")).rejects.toBeInstanceOf(
      QuoteRefreshTooSoon,
    );

    jest.mocked(api.post).mockRejectedValueOnce(new Error("down"));
    await expect(investmentApi.testDataSource("YAHOO")).rejects.toBeDefined();
  });
});

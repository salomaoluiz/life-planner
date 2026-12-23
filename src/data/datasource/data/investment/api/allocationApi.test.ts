import { ApiBusinessError } from "@domain/entities/errors";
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

const allocation = {
  assets: [
    {
      assetClass: "BR_REIT",
      assetId: "asset-1",
      currency: "BRL",
      currentInClassBp: 3125,
      effectiveScore: 9,
      idealInClassBp: 4091,
      name: "FII logística",
      score: 9,
      ticker: "XPLG11",
      valueCents: 900000,
    },
  ],
  classes: [
    {
      assetClass: "BR_REIT",
      currentBp: 2400,
      gapCents: 720000,
      status: "BELOW",
      targetBp: 3000,
      valueCents: 2880000,
    },
    {
      assetClass: "PRIVATE",
      currentBp: null,
      gapCents: null,
      status: "NO_TARGET",
      targetBp: null,
      valueCents: 300000,
    },
  ],
  outsideCents: 300000,
  ownerId: "owner-1",
  quotes: { asOf: "2026-12-02T14:05:00Z", stale: false },
  referenceTotalCents: 12000000,
  settings: { maxAssets: 2, minBlockCents: 50000 },
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe("allocationApi", () => {
  it("SHOULD read the allocation of one owner AND map classes with and without a target", async () => {
    (api.get as jest.Mock).mockResolvedValue(allocation);

    const result = await investmentApi.getAllocation({ ownerId: "owner-1" });

    expect(api.get).toHaveBeenCalledWith(
      "/v1/investments/allocation?ownerId=owner-1",
    );
    expect(result.referenceTotalCents).toBe(12000000);
    expect(result.classes[0]).toMatchObject({
      status: "BELOW",
      targetBp: 3000,
    });
    expect(result.classes[1]).toMatchObject({
      currentBp: null,
      gapCents: null,
      targetBp: null,
    });
    expect(result.assets[0]).toMatchObject({ score: 9, ticker: "XPLG11" });
    expect(result.quotes).toEqual({
      asOf: "2026-12-02T14:05:00Z",
      stale: false,
    });
  });

  it("SHOULD save targets with PUT AND answer the allocation", async () => {
    (api.put as jest.Mock).mockResolvedValue(allocation);

    await investmentApi.setAllocationTargets({
      ownerId: "owner-1",
      targets: [{ assetClass: "BR_REIT" as never, targetBp: 10000 }],
    });

    expect(api.put).toHaveBeenCalledWith("/v1/investments/allocation/targets", {
      ownerId: "owner-1",
      targets: [{ assetClass: "BR_REIT", targetBp: 10000 }],
    });
  });

  it("SHOULD save the simulator settings", async () => {
    (api.put as jest.Mock).mockResolvedValue({
      maxAssets: 3,
      minBlockCents: 70000,
    });

    expect(
      await investmentApi.setContributionSettings({
        maxAssets: 3,
        minBlockCents: 70000,
        ownerId: "owner-1",
      }),
    ).toEqual({
      maxAssetPortfolioBp: null,
      maxAssets: 3,
      minBlockCents: 70000,
    });
  });

  it("SHOULD send AND read the per-asset limits (spec 170)", async () => {
    (api.put as jest.Mock).mockResolvedValue({
      maxAssetPortfolioBp: 1000,
      maxAssets: 3,
      minBlockCents: 70000,
    });

    const result = await investmentApi.setContributionSettings({
      maxAssetPortfolioBp: 1000,
      maxAssets: 3,
      minBlockCents: 70000,
      ownerId: "owner-1",
    });

    expect(api.put).toHaveBeenLastCalledWith(
      "/v1/investments/allocation/settings",
      expect.objectContaining({ maxAssetPortfolioBp: 1000 }),
    );
    expect(result.maxAssetPortfolioBp).toBe(1000);
  });

  it("SHOULD read the limits of the allocation, null when not set (spec 170)", async () => {
    (api.get as jest.Mock).mockResolvedValue({
      ...allocation,
      classes: [
        { ...allocation.classes[0], maxAssetInClassBp: 2000 },
        allocation.classes[1],
      ],
      settings: { ...allocation.settings, maxAssetPortfolioBp: 1000 },
    });

    const result = await investmentApi.getAllocation({ ownerId: "owner-1" });

    expect(result.settings.maxAssetPortfolioBp).toBe(1000);
    expect(result.classes.map((item) => item.maxAssetInClassBp)).toEqual([
      2000,
      null,
    ]);
  });

  it("SHOULD simulate AND map blocks, after rows AND notices", async () => {
    (api.post as jest.Mock).mockResolvedValue({
      after: [
        {
          afterBp: 2754,
          assetClass: "BR_REIT",
          currentBp: 2400,
          targetBp: 3000,
        },
      ],
      amountCents: 1000000,
      blocks: [
        {
          amountCents: 700000,
          assetClass: "BR_REIT",
          assetId: "asset-1",
          kind: "ASSET",
          reason: { classCurrentBp: 2400, classTargetBp: 3000 },
          ticker: "XPLG11",
          unitPrice: { asOf: "2026-12-02", currency: "BRL", value: "105.40" },
        },
      ],
      notices: [
        { assetClass: "BR_STOCK", code: "CLASS_WITHOUT_ELIGIBLE_ASSET" },
      ],
      quotes: { asOf: null, stale: true },
    });

    const result = await investmentApi.simulateContribution({
      amountCents: 1000000,
      ownerId: "owner-1",
    });

    expect(api.post).toHaveBeenCalledWith(
      "/v1/investments/allocation/simulate",
      expect.objectContaining({ amountCents: 1000000, ownerId: "owner-1" }),
    );
    expect(result.blocks[0]).toMatchObject({
      amountCents: 700000,
      kind: "ASSET",
    });
    expect(result.after[0]?.afterBp).toBe(2754);
    expect(result.notices).toHaveLength(1);
    expect(result.quotes).toEqual({ asOf: null, stale: true });
  });

  it("SHOULD wrap a failed call in a domain error", async () => {
    (api.get as jest.Mock).mockRejectedValue(
      new ApiBusinessError("boom", 422, {}, {}),
    );

    await expect(
      investmentApi.getAllocation({ ownerId: "owner-1" }),
    ).rejects.toBeDefined();
    (api.put as jest.Mock).mockRejectedValue(new Error("boom"));
    await expect(
      investmentApi.setContributionSettings({
        maxAssets: 1,
        minBlockCents: 0,
        ownerId: "x",
      }),
    ).rejects.toBeDefined();
    (api.post as jest.Mock).mockRejectedValue(new Error("boom"));
    await expect(
      investmentApi.simulateContribution({ amountCents: 1, ownerId: "x" }),
    ).rejects.toBeDefined();
    (api.put as jest.Mock).mockRejectedValue(new Error("boom"));
    await expect(
      investmentApi.setAllocationTargets({ ownerId: "x", targets: [] }),
    ).rejects.toBeDefined();
  });
});

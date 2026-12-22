import { datasourcesMocks } from "@data/datasource/mocks/index.mocks";
import cache, { CacheStringKeys } from "@infrastructure/cache";

import financingRepositoryImpl from "./financingRepositoryImpl";

jest.mock("@infrastructure/cache", () => ({
  __esModule: true,
  CacheStringKeys: {
    CACHE_FINANCIAL_ACCOUNT_DATA: "CACHE_FINANCIAL_ACCOUNT_DATA",
  },
  default: { invalidate: jest.fn() },
}));

const datasource = jest.mocked(datasourcesMocks.financialFinancingDatasource);
const repository = financingRepositoryImpl(datasourcesMocks);
const params = { id: "financing-1", today: "2027-01-15" } as never;

beforeEach(() => jest.clearAllMocks());

describe.each([
  "adjustBalance",
  "amortize",
  "changeTerm",
  "create",
  "delete",
  "deleteEvent",
  "unlinkTransaction",
  "update",
] as const)("%s", (method) => {
  it("SHOULD drop the stored accounts AND forward the write", async () => {
    (datasource[method] as jest.Mock).mockResolvedValueOnce("done");

    await expect(repository[method](params)).resolves.toBe("done");
    expect(datasource[method]).toHaveBeenCalledWith(params);
    expect(cache.invalidate).toHaveBeenCalledWith(
      CacheStringKeys.CACHE_FINANCIAL_ACCOUNT_DATA,
    );
  });
});

describe.each(["get", "getHistory", "list", "preview", "simulate"] as const)(
  "%s",
  (method) => {
    it("SHOULD forward the read without touching the cache", async () => {
      (datasource[method] as jest.Mock).mockResolvedValueOnce("read");

      await expect(repository[method](params)).resolves.toBe("read");
      expect(datasource[method]).toHaveBeenCalledWith(params);
      expect(cache.invalidate).not.toHaveBeenCalled();
    });
  },
);

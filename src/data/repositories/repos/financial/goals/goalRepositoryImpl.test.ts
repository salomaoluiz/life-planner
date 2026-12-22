import { datasourcesMocks } from "@data/datasource/mocks/index.mocks";
import cache, { CacheStringKeys } from "@infrastructure/cache";

import goalRepositoryImpl from "./goalRepositoryImpl";

jest.mock("@infrastructure/cache", () => ({
  __esModule: true,
  CacheStringKeys: {
    CACHE_FINANCIAL_ACCOUNT_DATA: "CACHE_FINANCIAL_ACCOUNT_DATA",
  },
  default: { invalidate: jest.fn() },
}));

const datasource = jest.mocked(datasourcesMocks.financialGoalDatasource);
const repository = goalRepositoryImpl(datasourcesMocks);
const params = { id: "goal-1" } as never;

beforeEach(() => jest.clearAllMocks());

describe.each(["create", "delete", "update"] as const)("%s", (method) => {
  it("SHOULD drop the stored accounts AND forward the write", async () => {
    (datasource[method] as jest.Mock).mockResolvedValueOnce("done");

    await expect(repository[method](params)).resolves.toBe("done");
    expect(datasource[method]).toHaveBeenCalledWith(params);
    expect(cache.invalidate).toHaveBeenCalledWith(
      CacheStringKeys.CACHE_FINANCIAL_ACCOUNT_DATA,
    );
  });
});

describe.each(["get", "list", "preview"] as const)("%s", (method) => {
  it("SHOULD forward the read without touching the cache", async () => {
    (datasource[method] as jest.Mock).mockResolvedValueOnce("read");

    await expect(repository[method](params)).resolves.toBe("read");
    expect(datasource[method]).toHaveBeenCalledWith(params);
    expect(cache.invalidate).not.toHaveBeenCalled();
  });
});

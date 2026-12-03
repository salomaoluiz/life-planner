import { renderHook } from "@tests";

import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";

import { makeSummary } from "../Reviews/mocks/fixtures";
import useReviewsSummary from "./useReviewsSummary";

jest.mock("@infrastructure/fetcher");
jest.mock("@application/useCases", () => ({
  useCases: {
    getInvestmentReviewsSummaryUseCase: { execute: jest.fn(), uniqueName: "s" },
  },
}));

const query = new UseQueryFixture<unknown>();

beforeEach(() => {
  jest.clearAllMocks();
  query.reset();
  jest.mocked(useQuery).mockImplementation((() => query.build()) as never);
});

describe("useReviewsSummary", () => {
  it("SHOULD expose the due assets AND the summary WHILE reviews are on", () => {
    query.withData(makeSummary());

    const { result } = renderHook(() => useReviewsSummary("user-id"));

    expect(result.current.dueIds.has("asset-1")).toBe(true);
    expect(result.current.summary?.counts.overdue).toBe(2);
  });

  it("SHOULD hide the summary WHEN reviews are off OR the read failed", () => {
    query.withData(makeSummary({ enabled: false }));
    expect(
      renderHook(() => useReviewsSummary()).result.current.summary,
    ).toBeUndefined();

    query.reset().withData(null);
    expect(
      renderHook(() => useReviewsSummary()).result.current.dueIds.size,
    ).toBe(0);
  });

  it("SHOULD read through the use case AND answer null when it fails", async () => {
    const { useCases } = jest.requireMock("@application/useCases");

    renderHook(() => useReviewsSummary("user-id"));

    const fetch = jest.mocked(useQuery).mock.calls[0]?.[0]
      .fetch as () => Promise<unknown>;

    useCases.getInvestmentReviewsSummaryUseCase.execute.mockResolvedValueOnce(
      "ok",
    );
    await expect(fetch()).resolves.toBe("ok");
    expect(
      useCases.getInvestmentReviewsSummaryUseCase.execute,
    ).toHaveBeenCalledWith({
      ownerId: "user-id",
    });

    useCases.getInvestmentReviewsSummaryUseCase.execute.mockRejectedValueOnce(
      new Error("x"),
    );
    await expect(fetch()).resolves.toBeNull();
  });
});

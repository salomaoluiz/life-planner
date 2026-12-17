import { GenericError } from "@domain/entities/errors";

import { mocks, setup, spies } from "./mocks/useQueries.mocks";

it("SHOULD return one result per query with its own cache key", () => {
  spies.useReactQueries.mockReturnValueOnce([
    mocks.successResponse,
    mocks.pendingResponse,
  ] as never);

  const { result } = setup({
    queries: [
      { cacheKey: ["owner-1"], fetch: spies.fetch },
      { cacheKey: ["owner-2"], fetch: spies.fetch },
    ],
  });

  expect(result.current).toHaveLength(2);
  expect(result.current[0]).toMatchObject({
    cacheKey: ["owner-1"],
    data: { value: "success" },
    error: null,
    isFetching: false,
    status: "success",
  });
  expect(result.current[1]).toMatchObject({
    cacheKey: ["owner-2"],
    error: null,
    isFetching: true,
    status: "pending",
  });
});

it("SHOULD return a business error with the cache string context", () => {
  spies.useReactQueries.mockReturnValueOnce([
    mocks.businessErrorResponse,
  ] as never);

  const { result } = setup({
    queries: [{ cacheKey: ["CacheKey1", "CacheKey2"], fetch: spies.fetch }],
  });

  expect(result.current[0].error!.message).toEqual(expect.any(String));
  expect(result.current[0].error!.context).toEqual({
    cacheString: "CacheKey1-CacheKey2",
  });
  expect(result.current[0].status).toBe("error");
});

it("SHOULD build a generic error with the cache string context and throw it", () => {
  spies.useReactQueries
    .mockReturnValueOnce([mocks.errorResponse] as never)
    .mockReturnValueOnce([mocks.errorResponse] as never);

  try {
    setup({
      queries: [{ cacheKey: ["CacheKey1", "CacheKey2"], fetch: spies.fetch }],
    });
  } catch (e) {
    const thrown = e as GenericError;

    expect(thrown.message).toEqual("Error message");
    expect(thrown.context).toEqual({ cacheString: "CacheKey1-CacheKey2" });
  }
});

it("SHOULD fall back to the default message WHEN the error has none", () => {
  spies.useReactQueries
    .mockReturnValueOnce([mocks.errorWithoutMessageResponse] as never)
    .mockReturnValueOnce([mocks.errorWithoutMessageResponse] as never);

  try {
    setup({
      queries: [{ cacheKey: ["CacheKey1", "CacheKey2"], fetch: spies.fetch }],
    });
  } catch (e) {
    expect((e as GenericError).message).toEqual("Without error message");
  }
});

it("SHOULD refetch joining a running fetch and forward throwOnError", async () => {
  const refetch = jest
    .fn()
    .mockResolvedValueOnce(undefined)
    .mockRejectedValueOnce(new Error("offline"));
  spies.useReactQueries.mockReturnValueOnce([
    { ...(mocks.pendingResponse as object), refetch } as never,
  ]);

  const { result } = setup({
    queries: [{ cacheKey: ["CacheKey1"], fetch: spies.fetch }],
  });

  await result.current[0].refetch();
  expect(refetch).toHaveBeenCalledWith({ cancelRefetch: false });

  await expect(
    result.current[0].refetch({ throwOnError: true }),
  ).rejects.toThrow("offline");
});

it("SHOULD call useReactQueries with the default network mode AND no enabled option", () => {
  spies.useReactQueries.mockReturnValueOnce([mocks.pendingResponse] as never);

  setup({
    queries: [{ cacheKey: ["CacheKey1"], fetch: spies.fetch }],
  });

  expect(spies.useReactQueries).toHaveBeenCalledWith({
    queries: [
      {
        networkMode: "offlineFirst",
        queryFn: spies.fetch,
        queryKey: ["CacheKey1"],
      },
    ],
  });
});

it("SHOULD forward the network mode AND the enabled flag", () => {
  spies.useReactQueries.mockReturnValueOnce([mocks.pendingResponse] as never);

  setup({
    networkMode: "always",
    queries: [{ cacheKey: ["CacheKey1"], enabled: false, fetch: spies.fetch }],
  });

  expect(spies.useReactQueries).toHaveBeenCalledWith({
    queries: [
      {
        enabled: false,
        networkMode: "always",
        queryFn: spies.fetch,
        queryKey: ["CacheKey1"],
      },
    ],
  });
});

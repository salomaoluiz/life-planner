import { router, useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";

import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";

import { compareFixture } from "../../mocks/fixtures";
import useCompareViewModel from "./useCompareViewModel";

jest.mock("expo-router", () => ({
  router: { setParams: jest.fn() },
  useLocalSearchParams: jest.fn(),
}));
jest.mock("@infrastructure/fetcher");
jest.mock("@presentation/i18n", () => ({
  useTranslationLocale: () => ({ getLocale: () => ({ languageTag: "en-US" }) }),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    getCompareCandidatesUseCase: { execute: jest.fn() },
    getTripCompareUseCase: { execute: jest.fn() },
  },
}));

const candidates = new UseQueryFixture<unknown>();
const compare = new UseQueryFixture<unknown>();
function page(
  ids: string[],
  nextCursor: null | string = null,
  defaultIds: string[] = [],
) {
  return {
    defaultIds,
    items: ids.map((id) => ({
      endDate: "2027-04-26",
      id,
      name: `Trip ${id}`,
      startDate: "2027-04-12",
      status: "DONE",
    })),
    nextCursor,
  };
}

function setup(
  first = page(["a", "b", "c"], null, ["a", "b", "c"]),
  params: { ids?: string } = {},
) {
  jest.mocked(useLocalSearchParams).mockReturnValue(params);
  candidates.reset().withData(first);
  compare.reset().withData(compareFixture());
  jest
    .mocked(useQuery)
    .mockImplementation((({ cacheKey }: { cacheKey: string[] }) =>
      cacheKey[1] === "compareCandidates"
        ? candidates.build()
        : compare.build()) as never);

  return renderHook(() => useCompareViewModel());
}

beforeEach(() => jest.clearAllMocks());

describe("useCompareViewModel (spec 148)", () => {
  it("SHOULD preselect the default trips AND compare them", async () => {
    const { result } = setup();

    expect(result.current.selected).toEqual(["a", "b", "c"]);
    expect(result.current.ready).toBe(true);
    expect(result.current.compare?.trips).toHaveLength(2);
    expect(result.current.candidates).toHaveLength(3);

    const { useCases } = jest.requireMock("@application/useCases");

    const calls = jest.mocked(useQuery).mock.calls;

    await calls[calls.length - 1][0].fetch();

    expect(useCases.getTripCompareUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ ids: ["a", "b", "c"] }),
    );
  });

  it("SHOULD ask to choose WHEN there are fewer than 2 finished trips", () => {
    const { result } = setup(page(["a"], null, ["a"]));

    expect(result.current.ready).toBe(false);
    expect(result.current.compare).toBeUndefined();
    const calls = jest.mocked(useQuery).mock.calls;

    expect(calls[calls.length - 1][0].enabled).toBe(false);
  });

  it("SHOULD start from the ids of the URL instead of the default", () => {
    const { result } = setup(undefined, { ids: "c,a" });

    expect(result.current.selected).toEqual(["c", "a"]);
  });

  it("SHOULD add a trip AND write the ids to the URL", () => {
    const { result } = setup(page(["a", "b", "c", "d"], null, ["a", "b"]));

    act(() => result.current.onToggle("c"));

    expect(result.current.selected).toEqual(["a", "b", "c"]);
    expect(router.setParams).toHaveBeenCalledWith({ ids: "a,b,c" });
    expect(result.current.hint).toBeUndefined();
  });

  it("SHOULD refuse a fifth trip AND a removal below two, with a hint", () => {
    const { result } = setup(
      page(["a", "b", "c", "d", "e"], null, ["a", "b", "c"]),
      { ids: "a,b,c,d" },
    );

    act(() => result.current.onToggle("e"));

    expect(result.current.selected).toHaveLength(4);
    expect(result.current.hint).toBe("max");

    const two = setup(page(["a", "b"], null, ["a", "b"]));

    act(() => two.result.current.onToggle("a"));

    expect(two.result.current.selected).toEqual(["a", "b"]);
    expect(two.result.current.hint).toBe("min");
    expect(router.setParams).not.toHaveBeenCalled();
  });

  it("SHOULD load the next page of trips", async () => {
    const { useCases } = jest.requireMock("@application/useCases");

    useCases.getCompareCandidatesUseCase.execute.mockResolvedValue(page(["z"]));

    const { result } = setup(page(["a", "b"], "cursor", ["a", "b"]));

    expect(result.current.hasMore).toBe(true);

    await act(async () => result.current.onLoadMore());

    expect(useCases.getCompareCandidatesUseCase.execute).toHaveBeenCalledWith({
      cursor: "cursor",
    });
    expect(result.current.candidates.map((item) => item.id)).toEqual([
      "a",
      "b",
      "z",
    ]);
    expect(result.current.hasMore).toBe(false);

    await act(async () => result.current.onLoadMore());

    expect(useCases.getCompareCandidatesUseCase.execute).toHaveBeenCalledTimes(
      1,
    );
  });

  it("SHOULD report an error only WHILE there is no comparison", () => {
    const { result } = setup();

    compare.reset().withError();
    jest
      .mocked(useQuery)
      .mockImplementation((({ cacheKey }: { cacheKey: string[] }) =>
        cacheKey[1] === "compareCandidates"
          ? candidates.build()
          : compare.build()) as never);

    const failed = renderHook(() => useCompareViewModel());

    expect(result.current.errorKey).toBeUndefined();
    expect(failed.result.current.errorKey).toBe("travel.compare.error");
  });
});

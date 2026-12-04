import { useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useCases } from "@application/useCases";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import { candidatesPageFixture, tripFixture } from "../../../mocks/fixtures";
import useBringExistingViewModel from "./useBringExistingViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@application/useCases", () => ({
  useCases: {
    getTripLinkCandidatesUseCase: { execute: jest.fn(), uniqueName: "cands" },
    getTripUseCase: { execute: jest.fn(), uniqueName: "trip" },
    linkTripRowsUseCase: { execute: jest.fn(), uniqueName: "link" },
  },
}));

const trip = new UseQueryFixture<unknown>();
const candidates = new UseQueryFixture<unknown>();
const link = new UseMutationFixture<unknown, unknown>();

function setup(page = candidatesPageFixture()) {
  trip.reset().withData(tripFixture());
  candidates.reset().withData(page);
  jest
    .mocked(useQuery)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      props.cacheKey.includes("candidates")
        ? candidates.build()
        : trip.build()) as never);

  return renderHook(() => useBringExistingViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
  link.reset();
  jest.mocked(useLocalSearchParams).mockReturnValue({ id: "trip-1" });
  jest.mocked(useMutation).mockImplementation((() => link.build()) as never);
});

afterEach(() => jest.useRealTimers());

describe("useBringExistingViewModel (spec 144)", () => {
  it("SHOULD list the candidates with what each brings AND name the trip", () => {
    const { result } = setup();

    expect(result.current.tripName).toBe("Portugal trip");
    expect(result.current.isFamilyTrip).toBe(true);
    expect(result.current.count).toBe(3);
    expect(result.current.rows[0]).toMatchObject({
      detailKey: "travel.bring.installments",
      detailParams: { count: 10 },
      key: "INSTALLMENT_PLAN:p1",
      sourceName: "Cartão Família",
    });
    expect(result.current.rows[1].detailKey).toBeUndefined();
    expect(result.current.rows[2].detailKey).toBe("travel.bring.series");
  });

  it("SHOULD select rows AND bring exactly the chosen groups", () => {
    const { result } = setup();

    act(() => result.current.onToggle("INSTALLMENT_PLAN:p1"));
    act(() => result.current.onToggle("SINGLE:g2"));
    act(() => result.current.onToggle("SINGLE:g2"));

    expect(result.current.selectedCount).toBe(1);

    act(() => result.current.onSubmit());

    expect(link.value.mutate).toHaveBeenCalledWith({
      id: "trip-1",
      items: [{ groupId: "p1", groupType: "INSTALLMENT_PLAN" }],
    });
  });

  it("SHOULD NOT send anything without a selection", () => {
    const { result } = setup();

    act(() => result.current.onSubmit());

    expect(link.value.mutate).not.toHaveBeenCalled();
  });

  it("SHOULD debounce the search, clear the selection AND ask with the filters", () => {
    const { result } = setup();

    act(() => result.current.onToggle("SINGLE:g2"));
    act(() => result.current.onSearchChange("flights"));
    act(() => result.current.onSourceChange("FAMILY"));
    act(() => result.current.onFromChange(new Date(2027, 0, 5)));
    act(() => result.current.onToChange(new Date(2027, 2, 20)));

    expect(result.current.selectedCount).toBe(0);
    expect(result.current.search).toBe("flights");
    expect(result.current.from).toBe("2027-01-05");
    expect(result.current.to).toBe("2027-03-20");

    act(() => {
      jest.advanceTimersByTime(400);
    });

    const last = jest.mocked(useQuery).mock.calls.at(-1)?.[0] as {
      cacheKey: string[];
    };

    expect(last.cacheKey).toEqual(
      expect.arrayContaining(["flights", "2027-01-05", "2027-03-20", "FAMILY"]),
    );

    act(() => result.current.onFromChange(undefined));
    act(() => result.current.onToChange(undefined));

    expect(result.current.from).toBeUndefined();
    expect(result.current.to).toBeUndefined();
  });

  it("SHOULD refresh the trip AND close WHEN the groups were brought", () => {
    link.reset().withStatus("success");

    setup();

    expect(invalidateTravel).toHaveBeenCalled();
    expect(modalNavigation.closeModal).toHaveBeenCalled();
  });

  it("SHOULD load the next page", async () => {
    jest
      .mocked(useCases.getTripLinkCandidatesUseCase.execute)
      .mockResolvedValue(
        candidatesPageFixture({
          items: [candidatesPageFixture().items[1]],
        }),
      );
    const { result } = setup(candidatesPageFixture({ nextCursor: "c1" }));

    expect(result.current.hasMore).toBe(true);

    await act(async () => result.current.onLoadMore());

    expect(useCases.getTripLinkCandidatesUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ cursor: "c1", id: "trip-1", source: "ALL" }),
    );
    expect(result.current.count).toBe(4);
    expect(result.current.hasMore).toBe(false);

    await act(async () => result.current.onLoadMore());
    expect(useCases.getTripLinkCandidatesUseCase.execute).toHaveBeenCalledTimes(
      1,
    );
  });

  it("SHOULD say empty AND failed", () => {
    expect(
      setup(candidatesPageFixture({ items: [] })).result.current.isEmpty,
    ).toBe(true);

    candidates.reset();
    jest
      .mocked(useQuery)
      .mockImplementation(((props: { cacheKey: string[] }) =>
        props.cacheKey.includes("candidates")
          ? { ...candidates.build(), error: new Error("x") }
          : trip.build()) as never);

    expect(
      renderHook(() => useBringExistingViewModel()).result.current.errorKey,
    ).toBe("travel.bring.error");
  });
});

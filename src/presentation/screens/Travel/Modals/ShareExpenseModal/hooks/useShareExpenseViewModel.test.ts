import { useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useCases } from "@application/useCases";
import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import { splitItemFixture, tripFixture } from "../../../mocks/fixtures";
import useShareExpenseViewModel from "./useShareExpenseViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@application/useCases", () => ({
  useCases: {
    deleteTripShareUseCase: { execute: jest.fn() },
    getSplitItemsUseCase: { execute: jest.fn() },
    getTripUseCase: { execute: jest.fn() },
    setTripShareUseCase: { execute: jest.fn() },
  },
}));

const trip = new UseQueryFixture<unknown>();
const items = new UseQueryFixture<unknown>();

function setup() {
  jest.mocked(useLocalSearchParams).mockReturnValue({
    targetId: "tx-1",
    targetKind: "TRANSACTION",
    tripId: "trip-1",
  });
  jest
    .mocked(useQuery)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      props.cacheKey.includes("items")
        ? items.build()
        : trip.build()) as never);
  jest.mocked(invalidateTravel).mockResolvedValue(undefined);

  return renderHook(() => useShareExpenseViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  trip.reset().withData(tripFixture());
  items.reset().withData({
    items: [
      splitItemFixture({
        amountBrl: 10000,
        mode: null,
        people: [],
        state: "UNDECIDED",
      }),
    ],
    nextCursor: null,
  });
});

describe("useShareExpenseViewModel (spec 159 FR 7 to 9)", () => {
  it("SHOULD start shared equally among everyone with the parts the server will store", () => {
    const { result } = setup();

    expect(result.current.state).toBe("SHARED");
    expect(result.current.mode).toBe("EQUAL");
    expect(result.current.rows.map((row) => row.part)).toEqual([5000, 5000]);
    expect(result.current.bar.state).toBe("ok");
    expect(result.current.canSave).toBe(true);
    expect(result.current.canUndo).toBe(false);
  });

  it("SHOULD follow the weights AND leave out a person who is not chosen", () => {
    const { result } = setup();

    act(() => result.current.onMode("WEIGHTS"));
    act(() => result.current.onWeight("tr-2", "0.5"));

    expect(result.current.rows.map((row) => row.part)).toEqual([6667, 3333]);

    act(() => result.current.onToggle("tr-2"));

    expect(result.current.rows.map((row) => row.part)).toEqual([10000, 0]);
    expect(result.current.checkedCount).toBe(1);

    act(() => result.current.onAll());

    expect(result.current.checkedCount).toBe(2);
  });

  it("SHOULD block saving WHILE the amounts do not close", () => {
    const { result } = setup();

    act(() => result.current.onMode("AMOUNTS"));
    act(() => result.current.onAmount("tr-1", 6000));
    act(() => result.current.onAmount("tr-2", 3000));

    expect(result.current.bar).toEqual({
      done: 9000,
      left: 1000,
      state: "left",
    });
    expect(result.current.canSave).toBe(false);

    act(() => result.current.onAmount("tr-2", 4000));

    expect(result.current.bar.state).toBe("ok");
    expect(result.current.canSave).toBe(true);
  });

  it("SHOULD save the people of the mode AND close", async () => {
    const { result } = setup();

    act(() => result.current.onMode("WEIGHTS"));
    await act(async () => result.current.onSave());

    expect(useCases.setTripShareUseCase.execute).toHaveBeenCalledWith({
      id: "trip-1",
      mode: "WEIGHTS",
      people: [
        { travelerId: "tr-1", weight: 1 },
        { travelerId: "tr-2", weight: 1 },
      ],
      state: "SHARED",
      target: { id: "tx-1", kind: "TRANSACTION" },
    });
    expect(invalidateTravel).toHaveBeenCalledTimes(1);
    expect(modalNavigation.closeModal).toHaveBeenCalledTimes(1);
  });

  it("SHOULD mark as ours without mode or people AND save amounts per person", async () => {
    const { result } = setup();

    act(() => result.current.onState("OURS"));
    await act(async () => result.current.onSave());

    expect(useCases.setTripShareUseCase.execute).toHaveBeenLastCalledWith({
      id: "trip-1",
      state: "OURS",
      target: { id: "tx-1", kind: "TRANSACTION" },
    });

    act(() => result.current.onState("SHARED"));
    act(() => result.current.onMode("AMOUNTS"));
    act(() => result.current.onAmount("tr-1", 6000));
    act(() => result.current.onAmount("tr-2", 4000));
    await act(async () => result.current.onSave());

    expect(useCases.setTripShareUseCase.execute).toHaveBeenLastCalledWith(
      expect.objectContaining({
        people: [
          { amount: 6000, travelerId: "tr-1" },
          { amount: 4000, travelerId: "tr-2" },
        ],
      }),
    );
  });

  it("SHOULD go back to without split AND report a failure", async () => {
    items.withData({
      items: [splitItemFixture({ amountBrl: 10000 })],
      nextCursor: null,
    });

    const { result } = setup();

    expect(result.current.canUndo).toBe(true);

    await act(async () => result.current.onUndo());

    expect(useCases.deleteTripShareUseCase.execute).toHaveBeenCalledWith({
      id: "trip-1",
      target: { id: "tx-1", kind: "TRANSACTION" },
    });

    jest
      .mocked(useCases.setTripShareUseCase.execute)
      .mockRejectedValue(new Error("boom"));
    modalNavigation.closeModal.mockClear();

    await act(async () => result.current.onSave());

    expect(result.current.failed).toBe(true);
    expect(modalNavigation.closeModal).not.toHaveBeenCalled();
  });
});

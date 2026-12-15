import { useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useCases } from "@application/useCases";
import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import { splitItemFixture, tripFixture } from "../../../mocks/fixtures";
import useGuestExpenseViewModel from "./useGuestExpenseViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@application/useCases", () => ({
  useCases: {
    createGuestExpenseUseCase: { execute: jest.fn() },
    deleteGuestExpenseUseCase: { execute: jest.fn() },
    getFxRateUseCase: { execute: jest.fn() },
    getSplitItemsUseCase: { execute: jest.fn() },
    getTripUseCase: { execute: jest.fn() },
    updateGuestExpenseUseCase: { execute: jest.fn() },
  },
}));

const trip = new UseQueryFixture<unknown>();
const guests = new UseQueryFixture<unknown>();

function setup(params: Record<string, string> = { tripId: "trip-1" }) {
  jest.mocked(useLocalSearchParams).mockReturnValue(params);
  jest
    .mocked(useQuery)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      props.cacheKey.includes("items")
        ? guests.build()
        : trip.build()) as never);
  jest.mocked(invalidateTravel).mockResolvedValue(undefined);

  return renderHook(() => useGuestExpenseViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  trip.reset().withData(tripFixture());
  guests.reset().withData({ items: [], nextCursor: null });
  jest.mocked(useCases.getFxRateUseCase.execute).mockResolvedValue({
    currency: "EUR",
    date: "2027-04-13",
    quotedAt: "x",
    rate: "6.1",
    source: "AWESOMEAPI",
  });
});

function fill(result: {
  current: ReturnType<typeof useGuestExpenseViewModel>;
}) {
  act(() => result.current.onDescription("Winery tour"));
  act(() => result.current.onAmount(12000));
}

describe("useGuestExpenseViewModel (spec 159 FR 15 to 18)", () => {
  it("SHOULD start with the guest as payer, everyone sharing AND BRL", () => {
    const { result } = setup();

    expect(result.current.payerId).toBe("tr-2");
    expect(result.current.checked).toEqual(["tr-1", "tr-2"]);
    expect(result.current.currencies).toEqual(["BRL", "EUR"]);
    expect(result.current.currency).toBe("BRL");
    expect(result.current.isEditing).toBe(false);
    expect(result.current.canSave).toBe(false);
  });

  it("SHOULD save a BRL expense with an equal share AND close", async () => {
    const { result } = setup();

    fill(result);

    expect(result.current.canSave).toBe(true);

    await act(async () => result.current.onSave());

    expect(useCases.createGuestExpenseUseCase.execute).toHaveBeenCalledWith({
      amount: 12000,
      currency: "BRL",
      date: expect.any(String),
      description: "Winery tour",
      paidByTravelerId: "tr-2",
      share: {
        mode: "EQUAL",
        people: [{ travelerId: "tr-1" }, { travelerId: "tr-2" }],
      },
      tripId: "trip-1",
    });
    expect(modalNavigation.closeModal).toHaveBeenCalledTimes(1);
  });

  it("SHOULD read the rate of the day for the trip currency AND use the typed one when asked", async () => {
    const { result } = setup();

    act(() => result.current.onCurrency("EUR"));
    await act(async () => undefined);

    expect(useCases.getFxRateUseCase.execute).toHaveBeenCalledWith({
      currency: "EUR",
      date: expect.any(String),
    });
    expect(result.current.rate?.rate).toBe("6.1");

    fill(result);
    act(() => result.current.onManualRate("6.2"));
    act(() => result.current.onEditRate());
    await act(async () => result.current.onSave());

    expect(useCases.createGuestExpenseUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ currency: "EUR", fxRate: "6.2" }),
    );
    expect(result.current.editingRate).toBe(true);
  });

  it("SHOULD ask for a rate WHEN there is none for the day", async () => {
    jest
      .mocked(useCases.getFxRateUseCase.execute)
      .mockRejectedValue(new Error("none"));

    const { result } = setup();

    act(() => result.current.onCurrency("EUR"));
    await act(async () => undefined);
    fill(result);

    expect(result.current.rateMissing).toBe(true);
    expect(result.current.canSave).toBe(false);

    act(() => result.current.onManualRate("5.5"));

    expect(result.current.canSave).toBe(true);

    act(() => result.current.onManualRate(""));

    expect(result.current.manualRate).toBeUndefined();
  });

  it("SHOULD edit AND delete a stored expense", async () => {
    guests.withData({
      items: [
        splitItemFixture({
          amount: 190000,
          currency: "BRL",
          description: "Tour",
          paidByTravelerId: "tr-2",
          target: { id: "ge-1", kind: "GUEST_EXPENSE" },
        }),
      ],
      nextCursor: null,
    });

    const { result } = setup({ expenseId: "ge-1", tripId: "trip-1" });

    expect(result.current.isEditing).toBe(true);
    expect(result.current.description).toBe("Tour");
    expect(result.current.amount).toBe(190000);

    act(() => result.current.onDescription("Winery"));
    await act(async () => result.current.onSave());

    expect(useCases.updateGuestExpenseUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ description: "Winery", id: "ge-1" }),
    );

    await act(async () => result.current.onDelete());

    expect(useCases.deleteGuestExpenseUseCase.execute).toHaveBeenCalledWith(
      "ge-1",
    );
  });

  it("SHOULD toggle people, pick the date AND report failures", async () => {
    const { result } = setup();

    act(() => result.current.onToggle("tr-1"));
    expect(result.current.checked).toEqual(["tr-2"]);
    act(() => result.current.onToggle("tr-1"));
    expect(result.current.checked).toEqual(["tr-2", "tr-1"]);

    act(() => result.current.onDate(new Date(2027, 3, 14, 12)));
    expect(result.current.date).toBe("2027-04-14");
    act(() => result.current.onDate(undefined));
    expect(result.current.date).toBe("2027-04-14");
    act(() => result.current.onPayer("tr-2"));

    jest
      .mocked(useCases.createGuestExpenseUseCase.execute)
      .mockRejectedValue(new Error("boom"));
    fill(result);
    await act(async () => result.current.onSave());

    expect(result.current.failed).toBe(true);

    jest
      .mocked(useCases.deleteGuestExpenseUseCase.execute)
      .mockRejectedValue(new Error("boom"));
    await act(async () => result.current.onDelete());
    expect(useCases.deleteGuestExpenseUseCase.execute).not.toHaveBeenCalled();
  });
});

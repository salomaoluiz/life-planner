import { act, renderHook } from "@tests";

import { useCases } from "@application/useCases";
import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import useTravelMode from "@screens/Travel/hooks/useTravelMode";

import useTripFieldViewModel from "./useTripFieldViewModel";

jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Travel/hooks/useTravelMode");
jest.mock("@presentation/i18n", () => ({ useLocaleTag: () => "pt-BR" }));
jest.mock("@application/useCases", () => ({
  useCases: { getFxRateUseCase: { execute: jest.fn(), uniqueName: "fx" } },
}));

const rate = new UseQueryFixture<unknown>();
const portugal = { currency: "EUR", id: "t1", name: "Portugal" };
const serra = { currency: null, id: "t2", name: "Serra" };

function setup(
  overrides: Partial<Parameters<typeof useTripFieldViewModel>[0]> = {},
  trips: unknown[] = [portugal],
) {
  jest.mocked(useTravelMode).mockReturnValue({
    data: {
      defaultTripId: (trips[0] as { id: string })?.id ?? null,
      trips,
      walletAccountIds: ["wallet-1"],
    },
  } as never);
  jest.mocked(useQuery).mockImplementation((() => rate.build()) as never);

  return renderHook(() =>
    useTripFieldViewModel({
      dateIso: "2027-04-14",
      isEditing: false,
      isSingleRow: true,
      sourceCurrency: "BRL",
      ...overrides,
    }),
  );
}

beforeEach(() => {
  jest.clearAllMocks();
  rate.reset().withData({
    currency: "EUR",
    date: "2027-04-14",
    quotedAt: "x",
    rate: "6.123400",
    source: "AWESOMEAPI",
  });
});

describe("the Trip field (spec 145 FR 5, 6)", () => {
  it("SHOULD default to the first active trip AND show it with the travel mode badge", () => {
    const { result } = setup();

    expect(result.current.tripId).toBe("t1");
    expect(result.current.field).toMatchObject({
      isLocked: false,
      name: "Portugal",
      showBadge: true,
      visible: true,
    });
  });

  it("SHOULD hand over the wallets of the default trip, none for a locked trip (spec 162 FR 20)", () => {
    expect(setup().result.current.walletAccountIds).toEqual(["wallet-1"]);
    expect(
      setup({ lockedTrip: { currency: "EUR", id: "t1", name: "Portugal" } })
        .result.current.walletAccountIds,
    ).toEqual([]);
  });

  it("SHOULD clear the trip AND restore it, keeping the name for the button", () => {
    const { result } = setup();

    act(() => result.current.field.onClear());

    expect(result.current.tripId).toBeUndefined();
    expect(result.current.field).toMatchObject({
      isCleared: true,
      restoreName: "Portugal",
      visible: true,
    });

    act(() => result.current.field.onRestore());

    expect(result.current.tripId).toBe("t1");
  });

  it("SHOULD pick among two active trips", () => {
    const { result } = setup({}, [portugal, serra]);

    expect(result.current.field.canPick).toBe(true);

    act(() => result.current.field.onPick("t2"));

    expect(result.current.tripId).toBe("t2");
    expect(result.current.tripCurrency).toBeUndefined();
  });

  it("SHOULD show no field without an active trip, nor when editing", () => {
    expect(setup({}, []).result.current.field.visible).toBe(false);
    expect(setup({ isEditing: true }).result.current.field.visible).toBe(false);
    expect(setup({ isEditing: true }).result.current.tripId).toBeUndefined();
  });

  it("SHOULD keep the locked trip of a form opened from a trip, unclearable", () => {
    const { result } = setup(
      { lockedTrip: { currency: "EUR", id: "t9", name: "Lisbon" } },
      [],
    );

    expect(result.current.tripId).toBe("t9");
    expect(result.current.field).toMatchObject({
      isLocked: true,
      visible: true,
    });
    expect(useTravelMode).toHaveBeenCalledWith(false);
  });
});

describe("the local-currency block (spec 145 rule 9, 10)", () => {
  it("SHOULD appear for a trip with a destination currency on a BRL single row", () => {
    expect(setup().result.current.local.visible).toBe(true);
    expect(setup().result.current.local.currency).toBe("EUR");
  });

  it.each([
    ["a national trip", {}, [serra]],
    ["a foreign source", { sourceCurrency: "USD" as const }, [portugal]],
    ["an installment or recurrence", { isSingleRow: false }, [portugal]],
    ["an edit", { isEditing: true }, [portugal]],
  ])("SHOULD be hidden for %s", (_label, overrides, trips) => {
    expect(setup(overrides, trips).result.current.local.visible).toBe(false);
  });

  it("SHOULD be hidden once the trip is cleared AND discard what was typed", () => {
    const { result } = setup();

    act(() => result.current.local.onAmountChange(3850));
    act(() => result.current.field.onClear());

    expect(result.current.local.visible).toBe(false);
    expect(result.current.local.amountCents).toBe(0);
  });

  it("SHOULD prefill the rate of the day AND calculate the BRL value (EUR 38,50 at 6,1234 = R$ 235,75)", () => {
    const { result } = setup();

    act(() => result.current.local.onAmountChange(3850));

    expect(result.current.local.rateText).toBe("6,1234");
    expect(result.current.local.isFilled).toBe(true);
    expect(result.current.local.valueCents).toBe(23575);
    expect(result.current.local.payload).toEqual({
      fxRate: "6.1234",
      fxRateSource: "AWESOMEAPI",
      originalAmount: 3850,
      originalCurrency: "EUR",
    });
  });

  it("SHOULD mark the source MANUAL once the user types their own rate", () => {
    const { result } = setup();

    act(() => result.current.local.onAmountChange(3850));
    act(() => result.current.local.onRateChange("6,5"));

    expect(result.current.local.valueCents).toBe(25025);
    expect(result.current.local.payload).toMatchObject({
      fxRate: "6.5",
      fxRateSource: "MANUAL",
    });
  });

  it("SHOULD ask to type the rate WHEN no source answered, and send nothing until it is valid", () => {
    rate.reset().withData(null);
    const { result } = setup();

    act(() => result.current.local.onAmountChange(3850));

    expect(result.current.local.hasRateError).toBe(true);
    expect(result.current.local.rateInvalid).toBe(true);
    expect(result.current.local.payload).toBeUndefined();

    act(() => result.current.local.onRateChange("6,1"));

    expect(result.current.local.hasRateError).toBe(false);
    expect(result.current.local.payload).toMatchObject({
      fxRateSource: "MANUAL",
    });
  });

  it("SHOULD read the rate of the day of the row through the use case, null WHEN it fails", async () => {
    setup();

    const { enabled, fetch } = jest.mocked(useQuery).mock.calls[0][0];

    expect(enabled).toBe(true);

    jest.mocked(useCases.getFxRateUseCase.execute).mockResolvedValue({
      rate: "6",
    } as never);
    await expect(fetch()).resolves.toEqual({ rate: "6" });
    expect(useCases.getFxRateUseCase.execute).toHaveBeenCalledWith({
      currency: "EUR",
      date: "2027-04-14",
    });

    jest
      .mocked(useCases.getFxRateUseCase.execute)
      .mockRejectedValue(new Error("down"));
    await expect(fetch()).resolves.toBeNull();
  });
});

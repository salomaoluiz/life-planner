import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useCases } from "@application/useCases";
import {
  TripGroupType,
  TripUnlinkScope,
} from "@domain/entities/travel/TripExpenseEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import {
  expenseFixture,
  expensesPageFixture,
  tripFixture,
} from "../../mocks/fixtures";
import useTripExpensesViewModel from "./useTripExpensesViewModel";

jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@presentation/i18n", () => ({
  useTranslationLocale: () => ({ getLocale: () => ({ languageTag: "en-US" }) }),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    getTripExpensesUseCase: { execute: jest.fn(), uniqueName: "expenses" },
    unlinkTripRowUseCase: { execute: jest.fn(), uniqueName: "unlink" },
  },
}));

const query = new UseQueryFixture<unknown>();
const unlink = new UseMutationFixture<unknown, unknown>();
const trip = tripFixture();

function setup(page = expensesPageFixture(), canWrite = true) {
  query.reset().withData(page);
  jest.mocked(useQuery).mockImplementation((() => query.build()) as never);

  return renderHook(() => useTripExpensesViewModel(trip, canWrite));
}

beforeEach(() => {
  jest.clearAllMocks();
  unlink.reset();
  jest.mocked(useMutation).mockImplementation((() => unlink.build()) as never);
});

describe("useTripExpensesViewModel (spec 144)", () => {
  it("SHOULD group the rows by day with the category of each AND count them", () => {
    const { result } = setup(
      expensesPageFixture({
        count: 2,
        items: [
          expenseFixture({ date: "2027-03-10", id: "a" }),
          expenseFixture({ date: "2027-03-10", id: "b" }),
          expenseFixture({ date: "2027-03-02", id: "c" }),
        ],
      }),
    );

    expect(result.current.count).toBe(2);
    expect(result.current.days.map((day) => day.rows.length)).toEqual([2, 1]);
    expect(result.current.days[0].label).toMatch(/MAR/);
    expect(result.current.days[0].rows[0]).toMatchObject({
      categoryColor: "#4F5BD5",
      subtitleParts: ["Transporte"],
    });
    expect(result.current.totals).toHaveLength(1);
  });

  it("SHOULD not open or remove a projected occurrence AND mark transfers and incomes", () => {
    const { result } = setup(
      expensesPageFixture({
        items: [
          expenseFixture({ id: "p", projected: true }),
          expenseFixture({ id: "t", kind: "TRANSFER", outsideTotal: true }),
          expenseFixture({ id: "i", kind: "INCOME" }),
        ],
      }),
    );
    const rows = result.current.days.flatMap((day) => day.rows);

    expect(rows.find((row) => row.id === "p")).toMatchObject({
      canOpen: false,
      canRemove: false,
    });
    expect(rows.find((row) => row.id === "t")?.isTransfer).toBe(true);
    expect(rows.find((row) => row.id === "i")?.isIncome).toBe(true);
  });

  it("SHOULD say loading, empty AND failed", () => {
    query.reset();
    jest.mocked(useQuery).mockImplementation((() => ({
      ...query.build(),
      isFetching: true,
    })) as never);

    expect(
      renderHook(() => useTripExpensesViewModel(trip, true)).result.current
        .isLoading,
    ).toBe(true);

    expect(
      setup(expensesPageFixture({ items: [] })).result.current.isEmpty,
    ).toBe(true);

    query.reset();
    jest.mocked(useQuery).mockImplementation((() => ({
      ...query.build(),
      error: new Error("x"),
    })) as never);

    expect(
      renderHook(() => useTripExpensesViewModel(trip, true)).result.current
        .errorKey,
    ).toBe("travel.expenses.error");
  });

  it("SHOULD open the finance forms with the trip locked, and Bring existing", () => {
    const { result } = setup();

    result.current.onAdd();
    result.current.onBring();

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "add_new_transaction",
      {
        tripCurrency: "EUR",
        tripId: "trip-1",
        tripName: "Portugal trip",
      },
    );
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_bring_existing",
      {
        id: "trip-1",
      },
    );
  });

  it("SHOULD open a row in Finances by what it is", () => {
    const { result } = setup(
      expensesPageFixture({
        items: [
          expenseFixture({
            groupId: "split-1",
            groupType: TripGroupType.SPLIT,
            id: "s",
          }),
          expenseFixture({
            groupId: "tr-1",
            groupType: TripGroupType.TRANSFER,
            id: "t",
          }),
          expenseFixture({ id: "r" }),
        ],
      }),
    );
    const rows = result.current.days.flatMap((day) => day.rows);

    rows.forEach((row) => result.current.onOpenInFinance(row));

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "add_new_transaction",
      { splitId: "split-1" },
    );
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "add_new_transaction",
      { transferId: "tr-1" },
    );
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "add_new_transaction",
      { id: "r" },
    );
  });

  it("SHOULD remove a plain row at once AND ask the scope for a row of a plan or a series", () => {
    const { result } = setup(
      expensesPageFixture({
        items: [
          expenseFixture({ id: "plain" }),
          expenseFixture({
            groupType: TripGroupType.INSTALLMENT_PLAN,
            id: "plan",
            installment: { count: 10, number: 3 },
          }),
          expenseFixture({
            groupType: TripGroupType.RECURRENCE,
            id: "series",
            occurrence: { number: 2 },
          }),
        ],
      }),
    );
    const rows = result.current.days.flatMap((day) => day.rows);
    function byId(id: string) {
      return rows.find((row) => row.id === id)!;
    }

    act(() => result.current.onRemoveRequest(byId("plain")));
    expect(result.current.removing?.scoped).toBeUndefined();
    act(() => result.current.onRemoveConfirm());
    expect(unlink.value.mutate).toHaveBeenLastCalledWith({
      id: "trip-1",
      rowId: "plain",
      scope: undefined,
    });

    act(() => result.current.onRemoveRequest(byId("plan")));
    expect(result.current.removing?.scoped).toBe("INSTALLMENT");
    act(() => result.current.onScopeChange(TripUnlinkScope.ONLY_THIS));
    act(() => result.current.onRemoveConfirm());
    expect(unlink.value.mutate).toHaveBeenLastCalledWith({
      id: "trip-1",
      rowId: "plan",
      scope: "ONLY_THIS",
    });

    act(() => result.current.onRemoveRequest(byId("series")));
    expect(result.current.removing?.scoped).toBe("SERIES");
    act(() => result.current.onRemoveCancel());
    expect(result.current.removing).toBeUndefined();
  });

  it("SHOULD not confirm a removal that was not asked", () => {
    const { result } = setup();

    act(() => result.current.onRemoveConfirm());

    expect(unlink.value.mutate).not.toHaveBeenCalled();
  });

  it("SHOULD refresh the travel data AND close the sheet once the row left", () => {
    unlink.reset().withStatus("success");
    const { result } = setup();

    expect(invalidateTravel).toHaveBeenCalled();
    expect(result.current.removing).toBeUndefined();
  });

  it("SHOULD load the next page AND append its rows", async () => {
    jest.mocked(useCases.getTripExpensesUseCase.execute).mockResolvedValue(
      expensesPageFixture({
        items: [expenseFixture({ date: "2027-03-01", id: "next" })],
      }),
    );
    const { result } = setup(expensesPageFixture({ nextCursor: "c1" }));

    expect(result.current.hasMore).toBe(true);

    await act(async () => result.current.onLoadMore());

    expect(useCases.getTripExpensesUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ cursor: "c1", id: "trip-1" }),
    );
    expect(result.current.days.flatMap((day) => day.rows)).toHaveLength(2);
    expect(result.current.hasMore).toBe(false);

    await act(async () => result.current.onLoadMore());
    expect(useCases.getTripExpensesUseCase.execute).toHaveBeenCalledTimes(1);
  });

  it("SHOULD list the estimated rows apart AND open the confirm dialog with what it shows (spec 145 rule 18, 20)", () => {
    const estimated = expenseFixture({
      date: "2027-04-14",
      estimated: true,
      id: "est",
      original: { amount: 3850, currency: "EUR", fxRate: "6.123400" },
      sourceName: "Visa",
      value: 23575,
    });
    const { result } = setup(
      expensesPageFixture({
        approx: {
          approxBrl: 100,
          approxMissing: 0,
          estimatedBrl: 23575,
          estimatedCount: 1,
        },
        items: [estimated],
        totals: [
          { currency: "BRL", planned: 0, spent: 23575 },
          { currency: "EUR", planned: 0, spent: 640 },
        ],
      }),
    );

    expect(result.current.estimatedRows.map((row) => row.id)).toEqual(["est"]);
    expect(result.current.showApprox).toBe(true);
    expect(result.current.approx?.estimatedBrl).toBe(23575);

    act(() => result.current.onConfirmAmount(result.current.estimatedRows[0]));

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "confirm_transaction_amount",
      {
        date: "2027-04-14",
        description: "Passagens Lisboa",
        estimatedCents: "23575",
        fxRate: "6.123400",
        id: "est",
        originalAmount: "3850",
        originalCurrency: "EUR",
        sourceName: "Visa",
      },
    );
  });

  it("SHOULD hide the approximate total WHEN every row is BRL AND not open a confirm without the original amount", () => {
    const { result } = setup(
      expensesPageFixture({
        items: [expenseFixture({ estimated: true, id: "x" })],
      }),
    );

    expect(result.current.showApprox).toBe(false);

    act(() => result.current.onConfirmAmount(result.current.estimatedRows[0]));

    expect(modalNavigation.openModal).not.toHaveBeenCalled();
  });

  it("SHOULD toggle the full list of estimated rows", () => {
    const { result } = setup();

    expect(result.current.isEstimatedExpanded).toBe(false);

    act(() => result.current.onToggleEstimated());

    expect(result.current.isEstimatedExpanded).toBe(true);
  });
});

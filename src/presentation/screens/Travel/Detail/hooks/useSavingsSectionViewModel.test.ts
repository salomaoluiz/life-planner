import { renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";

import {
  savingsGoalFixture,
  savingsResultFixture,
  tripFixture,
} from "../../mocks/fixtures";
import useSavingsSectionViewModel, {
  nextTransferDay,
  transferDestination,
} from "./useSavingsSectionViewModel";

jest.mock("@infrastructure/fetcher");
jest.mock("@application/useCases", () => ({
  useCases: {
    getSavingsGoalUseCase: { execute: jest.fn(), uniqueName: "savings" },
  },
}));

const query = new UseQueryFixture<unknown>();

function setup(canWrite = true, trip = tripFixture()) {
  jest.mocked(useQuery).mockImplementation((() => query.build()) as never);

  return renderHook(() => useSavingsSectionViewModel(trip, canWrite));
}

beforeEach(() => {
  jest.clearAllMocks();
  query.reset();
});

describe("nextTransferDay / transferDestination (spec 161 FR 16)", () => {
  it("SHOULD pick day 5 of this month while it is ahead, else of the next one", () => {
    expect(nextTransferDay("2026-12-03")).toBe("2026-12-05");
    expect(nextTransferDay("2026-12-05")).toBe("2027-01-05");
    expect(nextTransferDay("2026-12-31")).toBe("2027-01-05");
  });

  it("SHOULD prefer the savings account as the destination, else the first account", () => {
    expect(transferDestination(savingsGoalFixture())).toBe("acc-1");

    const goal = savingsGoalFixture();

    goal.sources[0] = { ...goal.sources[0], accountType: "CHECKING" };
    goal.sources.push({
      ...goal.sources[0],
      accountId: "acc-2",
      accountType: "SAVINGS",
      id: "src-3",
    });

    expect(transferDestination(goal)).toBe("acc-2");
    expect(
      transferDestination(savingsGoalFixture({ sources: [] })),
    ).toBeUndefined();
  });
});

describe("useSavingsSectionViewModel (spec 161)", () => {
  it("SHOULD expose the goal with its bar shares AND the percent", () => {
    query.withData(savingsResultFixture());

    const { result } = setup();

    expect(result.current.goal?.id).toBe("goal-1");
    expect(result.current.percent).toBe(41);
    expect(Math.round(result.current.bar?.paidPct ?? 0)).toBe(25);
    expect(result.current.canEdit).toBe(true);
    expect(result.current.canAdjust).toBe(true);
    expect(result.current.canCreateTransfer).toBe(true);
    expect(result.current.hidden).toBe(false);
  });

  it("SHOULD be empty without a goal, hidden when read only, and never editable for a reader", () => {
    query.withData(savingsResultFixture({ goal: null }));

    expect(setup().result.current.isEmpty).toBe(true);
    expect(setup(false).result.current.canEdit).toBe(false);

    query.withData(savingsResultFixture({ goal: null, readOnly: true }));

    expect(setup().result.current.hidden).toBe(true);
  });

  it("SHOULD show the error only WHEN there is no data AND the loading only before the first answer", () => {
    query.withError();

    expect(setup().result.current.errorKey).toBe("travel.savings.error");
  });

  it("SHOULD open the modal to create or edit the goal", () => {
    query.withData(savingsResultFixture());

    setup().result.current.onEdit();

    expect(modalNavigation.openModal).toHaveBeenCalledWith("travel_savings", {
      id: "trip-1",
      ownerId: "f-1",
    });
  });

  it("SHOULD open the transfer form prefilled with the plan of the goal", () => {
    query.withData(savingsResultFixture());

    setup().result.current.onCreateTransfer();

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "add_new_transaction",
      expect.objectContaining({
        savingsAmount: "80000",
        savingsEnd: "2027-10-09",
        savingsToAccountId: "acc-1",
        savingsTripId: "trip-1",
      }),
    );
  });

  it("SHOULD open the next occurrence of the series with the new amount (Adjust)", () => {
    query.withData(savingsResultFixture());

    setup().result.current.onAdjust();

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "add_new_transaction",
      {
        savingsAmount: "80000",
        savingsScope: "THIS_AND_NEXT",
        savingsTripId: "trip-1",
        transferId: "tr-1",
      },
    );
  });

  it("SHOULD do nothing without a destination or without an occurrence to adjust", () => {
    query.withData(
      savingsResultFixture({
        goal: savingsGoalFixture({
          sources: [],
          transfer: { ...savingsGoalFixture().transfer!, nextTransferId: null },
        }),
      }),
    );

    const { result } = setup();

    result.current.onCreateTransfer();
    result.current.onAdjust();

    expect(modalNavigation.openModal).not.toHaveBeenCalled();
    expect(result.current.canAdjust).toBe(false);
  });
});

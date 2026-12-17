import { useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { TripRefused } from "@domain/entities/errors";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import {
  budgetResultFixture,
  savingsGoalFixture,
  savingsResultFixture,
  tripFixture,
} from "../../../mocks/fixtures";
import useTripSavingsViewModel from "./useTripSavingsViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@application/useCases", () => ({
  useCases: {
    deleteSavingsGoalUseCase: { execute: jest.fn(), uniqueName: "delete" },
    getSavingsCandidatesUseCase: { execute: jest.fn(), uniqueName: "cands" },
    getSavingsGoalUseCase: { execute: jest.fn(), uniqueName: "goal" },
    getTripBudgetUseCase: { execute: jest.fn(), uniqueName: "budget" },
    getTripUseCase: { execute: jest.fn(), uniqueName: "trip" },
    saveSavingsGoalUseCase: { execute: jest.fn(), uniqueName: "save" },
  },
}));

const trip = new UseQueryFixture<unknown>();
const goal = new UseQueryFixture<unknown>();
const budget = new UseQueryFixture<unknown>();
const candidates = new UseQueryFixture<unknown>();
const save = new UseMutationFixture<unknown, unknown>();
const remove = new UseMutationFixture<unknown, unknown>();

function setup(
  result = savingsResultFixture(),
  budgetResult = budgetResultFixture(),
  tripOverrides: Partial<ReturnType<typeof tripFixture>> = {},
) {
  trip
    .reset()
    .withData(tripFixture({ startDate: "2027-10-10", ...tripOverrides }));
  goal.reset().withData(result);
  budget.reset().withData(budgetResult);
  candidates.reset().withData({
    accounts: [
      {
        balance: 5000,
        currency: "BRL",
        id: "acc-2",
        name: "Checking",
        type: "CHECKING",
      },
      {
        balance: 100,
        currency: "USD",
        id: "acc-3",
        name: "Dollars",
        type: "CHECKING",
      },
    ],
    assets: [
      { assetClass: "BR_STOCK", id: "ast-2", name: "ITSA4", value: 9000 },
    ],
  });
  jest.mocked(useQuery).mockImplementation(((props: { cacheKey: string[] }) => {
    const key = props.cacheKey.join(".");

    if (key.includes("candidates")) {
      return candidates.build();
    }
    if (key.includes("savings")) {
      return goal.build();
    }
    if (key.includes("budget")) {
      return budget.build();
    }

    return trip.build();
  }) as never);

  return renderHook(() => useTripSavingsViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  save.reset();
  remove.reset();
  jest
    .mocked(useLocalSearchParams)
    .mockReturnValue({ id: "trip-1", ownerId: "owner-1" });
  jest
    .mocked(useMutation)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      props.cacheKey[0] === "delete" ? remove.build() : save.build()) as never);
});

describe("useTripSavingsViewModel (spec 161)", () => {
  it("SHOULD start the form from the stored goal AND preview the plan (spec example)", () => {
    const { result } = setup();

    expect(result.current.followBudget).toBe(true);
    expect(result.current.sources.map((source) => source.id)).toEqual([
      "acc-1",
      "ast-1",
    ]);
    expect(result.current.deadline).toBe("2027-10-09");
    expect(result.current.canDelete).toBe(true);
    expect(result.current.preview).toMatchObject({
      alreadyPaid: 380000,
      planOnly: false,
      saved: 240000,
    });
    expect(result.current.targetCents).toBe(1200000);
  });

  it("SHOULD fill the target with the idea estimate on Use WITHOUT saving (spec 164 FR 16)", () => {
    const { result } = setup(savingsResultFixture(), budgetResultFixture(), {
      estimate: {
        amount: 3800000,
        mode: "TOTAL" as never,
        perDay: 253333,
        perPerson: 1900000,
        total: 3800000,
      },
    });

    expect(result.current.ideaEstimateText).toBe("R$ 38,000");

    act(() => result.current.onUseIdeaEstimate());

    expect(result.current.followBudget).toBe(false);
    expect(result.current.targetCents).toBe(3800000);
    expect(save.value.mutate).not.toHaveBeenCalled();
  });

  it("SHOULD start a new goal following the budget with the day before the departure", () => {
    const { result } = setup(savingsResultFixture({ goal: null }));

    expect(result.current.followBudget).toBe(true);
    expect(result.current.deadline).toBe("2027-10-09");
    expect(result.current.canDelete).toBe(false);
    expect(result.current.preview.planOnly).toBe(true);
  });

  it("SHOULD not offer to follow a budget the trip does not have", () => {
    const { result } = setup(
      savingsResultFixture({ goal: null }),
      budgetResultFixture({ budget: null }),
    );

    expect(result.current.followBudget).toBe(false);
    expect(result.current.budgetTotal).toBeNull();

    act(() => result.current.onFollowToggle());

    expect(result.current.followBudget).toBe(false);
  });

  it("SHOULD edit the target, the deadline, the caps AND remove or add sources (10 at most, no repeats)", () => {
    const { result } = setup();

    act(() => result.current.onFollowToggle());
    act(() => result.current.onTargetChange(1000000));
    act(() => result.current.onDeadlineChange(new Date(2027, 8, 1, 12)));
    act(() => result.current.onCapChange("acc-1", 100000));
    act(() => result.current.onSourceRemove("ast-1"));
    act(() => result.current.onPick("ACCOUNT"));

    expect(result.current.followBudget).toBe(false);
    expect(result.current.targetCents).toBe(1000000);
    expect(result.current.deadline).toBe("2027-09-01");
    expect(result.current.sources).toHaveLength(1);
    expect(result.current.sources[0].cap).toBe(100000);
    expect(result.current.accountCandidates.map((item) => item.id)).toEqual([
      "acc-2",
      "acc-3",
    ]);

    act(() => result.current.onAddAccount("acc-2"));
    expect(result.current.picking).toBeUndefined();
    act(() => result.current.onAddAccount("acc-2"));
    act(() => result.current.onAddAccount("acc-3"));
    act(() => result.current.onPick("ASSET"));
    act(() => result.current.onAddAsset("ast-2"));
    act(() => result.current.onCapChange("acc-1", 0));

    expect(result.current.sources.map((source) => source.id)).toEqual([
      "acc-1",
      "acc-2",
      "acc-3",
      "ast-2",
    ]);
    expect(result.current.sources[0].cap).toBeNull();
    expect(result.current.sources[2].value).toBe(0);

    act(() => result.current.onPick(undefined));

    expect(result.current.picking).toBeUndefined();
  });

  it("SHOULD save the goal with the sources in order AND no typed target while it follows the budget", () => {
    const { result } = setup();

    act(() => result.current.onSave());

    expect(save.value.mutate).toHaveBeenCalledWith({
      deadline: "2027-10-09",
      followBudget: true,
      id: "trip-1",
      sources: [
        { capAmount: null, id: "acc-1", kind: "ACCOUNT" },
        { capAmount: null, id: "ast-1", kind: "ASSET" },
      ],
      targetAmount: null,
      today: expect.any(String),
    });
  });

  it("SHOULD show the problem and not save WHEN the target is missing", () => {
    const { result } = setup(
      savingsResultFixture({ goal: null }),
      budgetResultFixture({ budget: null }),
    );

    act(() => result.current.onSave());

    expect(save.value.mutate).not.toHaveBeenCalled();
    expect(result.current.errorKey).toBe(
      "travel.savings.errors.SAVINGS_TARGET_REQUIRED",
    );
  });

  it("SHOULD refuse a deadline after the departure before asking the server", () => {
    const { result } = setup(
      savingsResultFixture({
        goal: savingsGoalFixture({ deadline: "2027-10-11" }),
      }),
    );

    act(() => result.current.onSave());

    expect(save.value.mutate).not.toHaveBeenCalled();
    expect(result.current.errorKey).toBe(
      "travel.savings.errors.SAVINGS_DEADLINE_AFTER_START",
    );
  });

  it("SHOULD invalidate the travel data AND close after a save or a delete", () => {
    save.withStatus("success");
    setup();

    expect(invalidateTravel).toHaveBeenCalled();
    expect(modalNavigation.closeModal).toHaveBeenCalled();
  });

  it("SHOULD ask before deleting AND delete the goal on confirm", () => {
    const { result } = setup();

    act(() => result.current.onDeleteRequest());
    expect(result.current.confirmingDelete).toBe(true);

    act(() => result.current.onDeleteCancel());
    expect(result.current.confirmingDelete).toBe(false);

    act(() => result.current.onDeleteConfirm());
    expect(remove.value.mutate).toHaveBeenCalledWith("trip-1");
  });

  it("SHOULD map a refusal of the server to its message AND anything else to the generic one", () => {
    save.withError(new TripRefused("SAVINGS_SOURCE_NOT_OWNER"));
    expect(setup().result.current.failureKey).toBe(
      "travel.errors.SAVINGS_SOURCE_NOT_OWNER",
    );

    save.reset().withError();
    expect(setup().result.current.failureKey).toBe(
      "travel.savings.errors.generic",
    );
  });

  it("SHOULD be not found WHEN the goal cannot be read", () => {
    trip.reset().withData(tripFixture());
    goal.reset().withError();
    budget.reset().withData(budgetResultFixture());
    candidates.reset();
    jest.mocked(useQuery).mockImplementation(((props: {
      cacheKey: string[];
    }) => {
      const key = props.cacheKey.join(".");

      if (key.includes("candidates")) {
        return candidates.build();
      }
      if (key.includes("savings")) {
        return goal.build();
      }

      return key.includes("budget") ? budget.build() : trip.build();
    }) as never);

    const { result } = renderHook(() => useTripSavingsViewModel());

    expect(result.current.isNotFound).toBe(true);
    expect(result.current.isLoading).toBe(false);
  });

  it("SHOULD close the modal", () => {
    setup().result.current.onClose();

    expect(modalNavigation.closeModal).toHaveBeenCalled();
  });

  it("SHOULD refuse more than the maximum sources on save", () => {
    const base = savingsGoalFixture().sources[0];
    const many = Array.from({ length: 11 }, (_, index) => ({
      ...base,
      accountId: `acc-${index}`,
      id: `src-${index}`,
    }));
    const { result } = setup(
      savingsResultFixture({
        goal: savingsGoalFixture({ followBudget: false, sources: many }),
      }),
    );

    act(() => result.current.onSave());

    expect(save.value.mutate).not.toHaveBeenCalled();
    expect(result.current.errorKey).toBe(
      "travel.savings.errors.SAVINGS_TOO_MANY_SOURCES",
    );
  });

  it("SHOULD cope with a trip without a start date, ignored ids AND empty deadline changes", () => {
    const { result } = setup(
      savingsResultFixture({
        goal: savingsGoalFixture({ followBudget: false, target: 1500000 }),
      }),
      budgetResultFixture(),
      { startDate: undefined },
    );

    expect(result.current.startDate).toBeUndefined();

    act(() => result.current.onAddAccount("missing"));
    act(() => result.current.onAddAsset("missing"));
    act(() => result.current.onDeadlineChange(undefined));
    expect(result.current.sources.map((source) => source.id)).toEqual([
      "acc-1",
      "ast-1",
    ]);
    expect(result.current.deadline).toBe("2027-10-09");

    act(() => result.current.onSave());
    expect(save.value.mutate).not.toHaveBeenCalled();
    expect(result.current.errorKey).toBe(
      "travel.savings.errors.SAVINGS_DEADLINE_AFTER_START",
    );
  });

  it("SHOULD save a typed target WHEN the goal does not follow the budget", () => {
    const { result } = setup(
      savingsResultFixture({
        goal: savingsGoalFixture({ followBudget: false, target: 1500000 }),
      }),
    );

    act(() => result.current.onSave());

    expect(save.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({ targetAmount: 1500000 }),
    );
  });

  it("SHOULD mark loading candidates AND fall back to zero target without a budget", () => {
    trip.reset().withData(tripFixture({ startDate: "2027-10-10" }));
    goal.reset().withData(
      savingsResultFixture({
        goal: savingsGoalFixture({ followBudget: true }),
      }),
    );
    budget.reset().withData(budgetResultFixture({ budget: null }));
    candidates.reset().withIsFetching(true);
    jest.mocked(useQuery).mockImplementation(((props: {
      cacheKey: string[];
    }) => {
      const key = props.cacheKey.join(".");

      if (key.includes("candidates")) {
        return candidates.build();
      }
      if (key.includes("savings")) {
        return goal.build();
      }
      if (key.includes("budget")) {
        return budget.build();
      }

      return trip.build();
    }) as never);

    const { result } = renderHook(() => useTripSavingsViewModel());

    expect(result.current.isLoadingCandidates).toBe(true);
    expect(result.current.budgetTotal).toBeNull();
    expect(result.current.targetCents).toBe(0);
  });

  it("SHOULD leave the target untouched when using an idea estimate on a trip without one", () => {
    const { result } = setup(
      savingsResultFixture({
        goal: savingsGoalFixture({ followBudget: false, target: 1500000 }),
      }),
    );

    act(() => result.current.onUseIdeaEstimate());

    expect(result.current.targetCents).toBe(1500000);
    expect(save.value.mutate).not.toHaveBeenCalled();
  });
});

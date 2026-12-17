import { useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import CategoryDTO from "@application/dto/financial/CategoryDTO";
import { TripRefused } from "@domain/entities/errors";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import { budgetResultFixture, tripFixture } from "../../../mocks/fixtures";
import useTripBudgetViewModel from "./useTripBudgetViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@application/useCases", () => ({
  useCases: {
    deleteTripBudgetUseCase: { execute: jest.fn(), uniqueName: "delete" },
    getBudgetSuggestionsUseCase: { execute: jest.fn(), uniqueName: "sugg" },
    getFinancialCategoriesUseCase: { execute: jest.fn(), uniqueName: "cats" },
    getTripBudgetUseCase: { execute: jest.fn(), uniqueName: "budget" },
    getTripUseCase: { execute: jest.fn(), uniqueName: "trip" },
    saveTripBudgetUseCase: { execute: jest.fn(), uniqueName: "save" },
  },
}));

const trip = new UseQueryFixture<unknown>();
const budget = new UseQueryFixture<unknown>();
const suggestions = new UseQueryFixture<unknown>();
const categories = new UseQueryFixture<unknown>();
const save = new UseMutationFixture<unknown, unknown>();
const remove = new UseMutationFixture<unknown, unknown>();

function category(id: string, overrides: Record<string, unknown> = {}) {
  return {
    icon: "tag",
    iconColor: "#111111",
    id,
    name: id,
    status: "ACTIVE",
    type: "EXPENSE",
    ...overrides,
  } as unknown as CategoryDTO;
}

function setup(
  result = budgetResultFixture(),
  tripOverrides: Partial<ReturnType<typeof tripFixture>> = {},
) {
  trip.reset().withData(tripFixture(tripOverrides));
  budget.reset().withData(result);
  suggestions.reset().withData({
    categories: [
      {
        archived: false,
        color: "#222222",
        icon: "bus",
        id: "bus",
        name: "Bus",
      },
      {
        archived: false,
        color: "#333333",
        icon: "tag",
        id: "tours",
        name: "Tours",
      },
    ],
    pastTrips: ["tours"],
    usedInTrip: ["bus", "cat-food"],
  });
  categories
    .reset()
    .withData([
      category("bus"),
      category("salary", { type: "INCOME" }),
      category("old", { status: "ARCHIVED" }),
    ]);
  jest.mocked(useQuery).mockImplementation(((props: { cacheKey: string[] }) => {
    const key = props.cacheKey.join(".");

    if (key.includes("budgetSuggestions")) {
      return suggestions.build();
    }
    if (key.includes("budgetCategories")) {
      return categories.build();
    }
    if (key.includes("budget")) {
      return budget.build();
    }

    return trip.build();
  }) as never);

  return renderHook(() => useTripBudgetViewModel());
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

describe("useTripBudgetViewModel (spec 146)", () => {
  it("SHOULD start the form from the stored budget AND total the lines", () => {
    const { result } = setup();

    expect(result.current.lines.map((line) => line.categoryId)).toEqual([
      "cat-hotel",
      "cat-food",
    ]);
    expect(result.current.total).toBe(1200000);
    expect(result.current.canRemove).toBe(true);
    expect(result.current.tripName).toBe("Portugal trip");
    expect(result.current.ideaEstimateText).toBeUndefined();
  });

  it("SHOULD show the idea estimate as a reference WITHOUT applying it (spec 164 FR 16)", () => {
    const { result } = setup(budgetResultFixture(), {
      estimate: {
        amount: 3800000,
        mode: "TOTAL" as never,
        perDay: 253333,
        perPerson: 1900000,
        total: 3800000,
      },
    });

    expect(result.current.ideaEstimateText).toBe("R$ 38,000");
    expect(result.current.total).toBe(1200000);
    expect(result.current.lines.map((line) => line.amount)).toEqual([
      800000, 400000,
    ]);
  });

  it("SHOULD offer only active expense categories AND suggestions that are not lines yet", () => {
    const { result } = setup();

    expect(result.current.categoryNodes.map((node) => node.id)).toEqual([
      "bus",
    ]);
    expect(result.current.usedInTrip.map((item) => item.id)).toEqual(["bus"]);
    expect(result.current.pastTrips.map((item) => item.id)).toEqual(["tours"]);
  });

  it("SHOULD add, change, move AND remove lines, Others included", () => {
    const { result } = setup();

    act(() => result.current.onAddCategory("bus"));
    act(() => result.current.onAmountChange("bus", 5000));
    act(() => result.current.onLineMove(2, -1));
    act(() => result.current.onOtherChange(1000));

    expect(result.current.lines.map((line) => line.categoryId)).toEqual([
      "cat-hotel",
      "bus",
      "cat-food",
    ]);
    expect(result.current.total).toBe(1206000);

    act(() => result.current.onLineRemove("bus"));
    act(() => result.current.onOtherChange(0));

    expect(result.current.otherAmount).toBe(0);
    expect(result.current.lines).toHaveLength(2);
  });

  it("SHOULD refuse to save an empty budget with an inline error, AND save a valid one", () => {
    const { result } = setup(
      budgetResultFixture({ budget: null, categories: [] }),
    );

    act(() => result.current.onSave());

    expect(save.value.mutate).not.toHaveBeenCalled();
    expect(result.current.errorKey).toBe("travel.budget.errors.empty");

    act(() => result.current.onOtherChange(2500));
    act(() => result.current.onSave());

    expect(save.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({ id: "trip-1", lines: [], otherAmount: 2500 }),
    );
  });

  it("SHOULD close and refresh the trip WHEN the save or the removal succeeds", () => {
    save.withStatus("success");
    setup();

    expect(invalidateTravel).toHaveBeenCalled();
    expect(modalNavigation.closeModal).toHaveBeenCalled();
  });

  it("SHOULD ask before removing AND remove through the use case", () => {
    const { result } = setup();

    act(() => result.current.onRemoveRequest());
    expect(result.current.confirmingRemove).toBe(true);

    act(() => result.current.onRemoveConfirm());
    expect(remove.value.mutate).toHaveBeenCalledWith("trip-1");

    act(() => result.current.onRemoveCancel());
    expect(result.current.confirmingRemove).toBe(false);
  });

  it("SHOULD name the refusal of a rule AND fall back to a generic message", () => {
    save.withError(new TripRefused("CATEGORY_NOT_ALLOWED"));

    expect(setup().result.current.failureKey).toBe(
      "travel.errors.CATEGORY_NOT_ALLOWED",
    );

    save.reset().withError();

    expect(setup().result.current.failureKey).toBe(
      "travel.budget.errors.generic",
    );
  });

  it("SHOULD toggle a line AND Others in daily, total only the daily ones AND save the flags (spec 147)", () => {
    const { result } = setup();

    // The fixture has Hotels out of daily (800000) and Food in daily (400000); Others has no amount.
    expect(result.current.dailyTotal).toBe(400000);
    expect(result.current.tripDays).toBe(15);
    expect(result.current.dailyPerDay).toBe(26666);

    act(() => result.current.onDailyToggle("cat-hotel", true));

    expect(result.current.dailyTotal).toBe(1200000);

    act(() => result.current.onOtherChange(100000));
    act(() => result.current.onOtherDailyToggle(false));

    expect(result.current.dailyTotal).toBe(1200000);

    act(() => result.current.onSave());

    expect(save.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        lines: [
          expect.objectContaining({ categoryId: "cat-hotel", inDaily: true }),
          expect.objectContaining({ categoryId: "cat-food", inDaily: true }),
        ],
        otherAmount: 100000,
        otherInDaily: false,
      }),
    );
  });

  it("SHOULD fall back to empty owner, show the not-allowed error, add unknown category safely AND show not found", () => {
    jest
      .mocked(useLocalSearchParams)
      .mockReturnValue({ id: "trip-1" } as never);
    trip.reset().withData(tripFixture({ currency: undefined }));
    budget.reset().withError();
    suggestions.reset().withData({
      categories: [],
      pastTrips: [],
      usedInTrip: [],
    });
    categories.reset().withData([]);
    jest.mocked(useQuery).mockImplementation(((props: {
      cacheKey: string[];
    }) => {
      const key = props.cacheKey.join(".");

      if (key.includes("budgetSuggestions")) {
        return suggestions.build();
      }
      if (key.includes("budgetCategories")) {
        return categories.build();
      }
      if (key.includes("budget")) {
        return budget.build();
      }

      return trip.build();
    }) as never);
    const notFound = renderHook(() => useTripBudgetViewModel());

    expect(notFound.result.current.isNotFound).toBe(true);
    expect(notFound.result.current.isLoading).toBe(false);
    expect(notFound.result.current.currency).toBeUndefined();
    expect(notFound.result.current.tripName).toBe("Portugal trip");

    const query = jest
      .mocked(useQuery)
      .mock.calls.map((call) => call[0].cacheKey);
    expect(query).toContainEqual(["travel", "budgetCategories", ""]);

    save.reset();
    jest
      .mocked(useLocalSearchParams)
      .mockReturnValue({ id: "trip-1", ownerId: "owner-1" });
    const { result } = setup(
      budgetResultFixture({ budget: null, categories: [] }),
    );

    act(() => result.current.onAddCategory("missing"));
    expect(result.current.lines).toEqual([]);

    act(() => result.current.onOtherChange(1000));
    act(() => result.current.onAddCategory("bus"));
    act(() => result.current.onAmountChange("bus", 0));
    act(() => result.current.onSave());
    expect(save.value.mutate).not.toHaveBeenCalled();
    expect(result.current.errorKey).toBe("travel.budget.errors.notAllowed");
  });
});

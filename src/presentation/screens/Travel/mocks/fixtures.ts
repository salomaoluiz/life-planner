import OwnerDTO from "@application/dto/user/OwnerDTO";
import { TripBudgetResult } from "@domain/entities/travel/TripBudgetEntities";
import { TripDayAvailable } from "@domain/entities/travel/TripDayEntities";
import {
  Trip,
  TripStatus,
  TripTravelerKind,
} from "@domain/entities/travel/TripEntities";
import {
  TripExpense,
  TripExpensesPage,
  TripGroupType,
  TripLinkCandidatesPage,
  TripUnlinkScope,
} from "@domain/entities/travel/TripExpenseEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { DEFAULT_TRIP_COLOR } from "@presentation/constants/tripCover";

import { TripDayVM, TripExpensesVM } from "../Detail/hooks";
import { paceBars } from "../models/dayModel";
import TripUIModel from "../models/TripUIModel";

export const owners = [
  new OwnerDTO({ id: "u-1", name: "Ana", type: OwnerType.USER }),
  new OwnerDTO({ id: "f-1", name: "Family Neto", type: OwnerType.FAMILY }),
];

// Spec 146: a budget of a trip with two lines and Others.
export function budgetResultFixture(
  overrides: Partial<TripBudgetResult> = {},
): TripBudgetResult {
  const figures = { estimated: 0, planned: 0, spent: 0 };

  return {
    budget: {
      lines: [
        {
          ...figures,
          amount: 800000,
          categoryId: "cat-hotel",
          childHint: ["cat-bnb"],
          id: "line-1",
          inDaily: false,
          position: 0,
          restOfSubtree: false,
          spent: 650000,
          state: "OK",
          usedBp: 8125,
        },
        {
          ...figures,
          amount: 400000,
          categoryId: "cat-food",
          childHint: [],
          id: "line-2",
          inDaily: true,
          planned: 100000,
          position: 1,
          restOfSubtree: false,
          spent: 330000,
          state: "OVER",
          usedBp: 10750,
        },
      ],
      other: {
        ...figures,
        amount: null,
        spent: 29000,
        state: "NONE",
        usedBp: null,
      },
      otherInDaily: true,
      perDay: { daily: 26666, days: 15, total: 80000 },
      total: {
        ...figures,
        amount: 1200000,
        approxMissing: 0,
        destinationRemaining: {
          amount: 77700,
          currency: "EUR",
          rate: "6.1234",
          rateDate: "2027-04-14",
        },
        estimated: 76015,
        planned: 100000,
        remaining: 90999,
        spent: 1009000,
        state: "WARNING",
        usedBp: 9242,
      },
      updatedAt: "2027-04-14T12:00:00.000Z",
    },
    categories: [
      {
        archived: false,
        color: "tint-purple",
        icon: "bed",
        id: "cat-hotel",
        name: "Hotels",
      },
      {
        archived: false,
        color: "tint-orange",
        icon: "food",
        id: "cat-food",
        name: "Food",
      },
      {
        archived: false,
        color: "tint-purple",
        icon: "home",
        id: "cat-bnb",
        name: "Rentals",
      },
    ],
    readOnly: false,
    ...overrides,
  };
}

export function candidatesPageFixture(
  overrides: Partial<TripLinkCandidatesPage> = {},
): TripLinkCandidatesPage {
  return {
    items: [
      {
        currency: "BRL",
        date: "2027-01-10",
        description: "Passagens Lisboa",
        groupId: "p1",
        groupType: TripGroupType.INSTALLMENT_PLAN,
        installmentCount: 10,
        projected: false,
        sourceName: "Cartão Família",
        value: 1380000,
      },
      {
        currency: "EUR",
        date: "2027-02-02",
        description: "Trem",
        groupId: "g2",
        groupType: TripGroupType.SINGLE,
        projected: false,
        value: 5800,
      },
      {
        currency: "BRL",
        date: "2027-02-03",
        description: "Aluguel",
        frequency: { interval: 1, unit: "MONTH" },
        groupId: "s3",
        groupType: TripGroupType.RECURRENCE,
        projected: false,
        value: 90000,
      },
    ],
    nextCursor: null,
    ...overrides,
  };
}

// Spec 147: a trip in progress on day 3 of 15, 305.40 spent today out of an allowance of 625.38.
export function dayFixture(
  overrides: Partial<TripDayAvailable> = {},
): TripDayAvailable {
  return {
    allowance: {
      amount: 62538,
      destination: {
        amount: 5226,
        currency: "EUR",
        rate: "6.1234",
        rateDate: "2027-04-14",
      },
      leftToday: 31998,
      spentToday: 30540,
      usedBp: 4883,
    },
    approxMissing: 0,
    available: true,
    categories: [
      { color: DEFAULT_TRIP_COLOR, icon: "food", id: "cat-food", name: "Food" },
    ],
    date: "2027-04-14",
    dayNumber: 3,
    days: [
      { date: "2027-04-12", spent: 98000 },
      { date: "2027-04-13", spent: 89000 },
      { date: "2027-04-14", spent: 30540 },
    ],
    daysLeft: 13,
    exhaustedBy: null,
    fallback: null,
    outsideDaily: { categoryIds: [], spentToday: 0 },
    readOnly: false,
    state: "OK",
    today: { count: 1, rows: [expenseFixture({ date: "2027-04-14" })] },
    totalDays: 15,
    ...overrides,
  };
}

// A view model of the day section; the handlers are spies.
export function dayVmFixture(overrides: Partial<TripDayVM> = {}): TripDayVM {
  const day = dayFixture();

  return {
    bars: paceBars(day, "2027-04-12", "2027-04-26"),
    canAdd: true,
    canEditBudget: true,
    day,
    errorKey: undefined,
    hasBudget: true,
    isHidden: false,
    isLoading: false,
    languageTag: "en-US",
    onAdd: jest.fn(),
    onEditBudget: jest.fn(),
    onRetry: jest.fn(),
    outsideNames: [],
    percent: 49,
    rows: [
      {
        categoryColor: DEFAULT_TRIP_COLOR,
        categoryIcon: "food",
        currency: "BRL",
        estimated: false,
        id: "r1",
        isIncome: false,
        personal: false,
        subtitleParts: ["Food"],
        title: "Lunch",
        valueCents: 22343,
      },
    ],
    today: "2027-04-14",
    tone: "accent",
    ...overrides,
  };
}

export function expenseFixture(
  overrides: Partial<TripExpense> = {},
): TripExpense {
  return {
    canOpen: true,
    canRemove: true,
    categoryId: "c1",
    currency: "BRL",
    date: "2027-03-10",
    description: "Passagens Lisboa",
    estimated: false,
    groupId: "r1",
    groupType: TripGroupType.SINGLE,
    id: "r1",
    kind: "EXPENSE",
    outsideTotal: false,
    personal: false,
    projected: false,
    sourceName: "Cartão Família",
    value: 138000,
    ...overrides,
  };
}

export function expensesPageFixture(
  overrides: Partial<TripExpensesPage> = {},
): TripExpensesPage {
  return {
    approx: {
      approxBrl: 0,
      approxMissing: 0,
      estimatedBrl: 0,
      estimatedCount: 0,
    },
    categories: [
      {
        color: DEFAULT_TRIP_COLOR,
        icon: "airplane",
        id: "c1",
        name: "Transporte",
      },
    ],
    count: 1,
    items: [expenseFixture()],
    nextCursor: null,
    totals: [{ currency: "BRL", planned: 0, spent: 138000 }],
    ...overrides,
  };
}

// A view model of the expenses section with one row on one day; the handlers are spies.
export function expensesVmFixture(
  overrides: Partial<TripExpensesVM> = {},
): TripExpensesVM {
  const item = expenseFixture();

  return {
    approx: {
      approxBrl: 0,
      approxMissing: 0,
      estimatedBrl: 0,
      estimatedCount: 0,
    },
    canWrite: true,
    count: 1,
    days: [
      {
        date: item.date,
        label: "10 MAR 2027",
        rows: [
          {
            canOpen: true,
            canRemove: true,
            categoryColor: DEFAULT_TRIP_COLOR,
            categoryIcon: "airplane",
            currency: "BRL",
            groupType: item.groupType,
            id: item.id,
            isIncome: false,
            isTransfer: false,
            item,
            outsideTotal: false,
            personal: false,
            projected: false,
            sourceName: item.sourceName,
            subtitleParts: ["Transporte"],
            title: item.description,
            valueCents: item.value,
          },
        ],
      },
    ],
    errorKey: undefined,
    estimatedRows: [],
    hasMore: false,
    isEmpty: false,
    isEstimatedExpanded: false,
    isLoading: false,
    isLoadingMore: false,
    isRemoving: false,
    languageTag: "en-US",
    onAdd: jest.fn(),
    onBring: jest.fn(),
    onConfirmAmount: jest.fn(),
    onLoadMore: jest.fn(),
    onOpenInFinance: jest.fn(),
    onRemoveCancel: jest.fn(),
    onRemoveConfirm: jest.fn(),
    onRemoveRequest: jest.fn(),
    onRetry: jest.fn(),
    onScopeChange: jest.fn(),
    onToggleEstimated: jest.fn(),
    removing: undefined,
    scope: TripUnlinkScope.ALL,
    showApprox: false,
    today: "2027-03-05",
    totals: [{ currency: "BRL", planned: 120000, spent: 138000 }],
    tripCurrency: undefined,
    ...overrides,
  } as unknown as TripExpensesVM;
}

export function modelFixture(
  overrides: Partial<Trip> = {},
  today = "2026-12-04",
): TripUIModel {
  return new TripUIModel(tripFixture(overrides), {
    languageTag: "en-US",
    owners,
    today,
  });
}

export function tripFixture(overrides: Partial<Trip> = {}): Trip {
  return {
    color: DEFAULT_TRIP_COLOR,
    currency: "EUR",
    destinations: [
      { countryCode: "PT", name: "Lisbon" },
      { countryCode: "PT", name: "Porto" },
    ],
    endDate: "2027-04-26",
    icon: "airplane",
    id: "trip-1",
    name: "Portugal trip",
    owner: { id: "f-1", type: OwnerType.FAMILY },
    readOnly: false,
    startDate: "2027-04-12",
    status: TripStatus.PLANNING,
    travelers: [
      {
        formerMember: false,
        id: "tr-1",
        kind: TripTravelerKind.MEMBER,
        name: "Ana",
        userId: "u-1",
      },
      {
        formerMember: false,
        id: "tr-2",
        kind: TripTravelerKind.GUEST,
        name: "João",
      },
    ],
    travelMode: { available: false, enabled: false },
    ...overrides,
  };
}

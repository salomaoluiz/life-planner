import OwnerDTO from "@application/dto/user/OwnerDTO";
import { BookingAttachment } from "@domain/entities/travel/TripAttachmentEntities";
import {
  BookingDetail,
  BookingKind,
  BookingStatus,
  TripBooking,
  TripBookingsPage,
} from "@domain/entities/travel/TripBookingEntities";
import { TripBudgetResult } from "@domain/entities/travel/TripBudgetEntities";
import {
  ChecklistGroup,
  ChecklistItem,
  ChecklistState,
  ChecklistTemplatesResult,
  TripChecklist,
} from "@domain/entities/travel/TripChecklistEntities";
import { CurrencyView } from "@domain/entities/travel/TripCurrencyEntities";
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
import {
  Itinerary,
  ItineraryItemKind,
  ItinerarySummary,
} from "@domain/entities/travel/TripItineraryEntities";
import {
  PackingItem,
  PackingQuantityMode,
  PackingTemplatesResult,
  TripPacking,
} from "@domain/entities/travel/TripPackingEntities";
import {
  PlaceCategoriesResult,
  PlacePriority,
  TripPlace,
  TripPlacesPage,
  VisitedPlace,
} from "@domain/entities/travel/TripPlaceEntities";
import {
  TripCompare,
  TripReport,
} from "@domain/entities/travel/TripReportEntities";
import {
  SavingsGoal,
  SavingsGoalResult,
} from "@domain/entities/travel/TripSavingsEntities";
import { TripSettlement } from "@domain/entities/travel/TripSettlementEntities";
import {
  SplitItem,
  TripSplit,
} from "@domain/entities/travel/TripSplitEntities";
import { TripWeather } from "@domain/entities/travel/TripWeatherEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { DEFAULT_TRIP_COLOR } from "@presentation/constants/tripCover";
import { AttachmentsVM } from "@screens/Travel/hooks/useBookingAttachments";

import { TripDayVM, TripExpensesVM } from "../Detail/hooks";
import { paceBars } from "../models/dayModel";
import TripUIModel from "../models/TripUIModel";

export const owners = [
  new OwnerDTO({ id: "u-1", name: "Ana", type: OwnerType.USER }),
  new OwnerDTO({ id: "f-1", name: "Family Neto", type: OwnerType.FAMILY }),
];

export function attachmentsVmFixture(
  overrides: Partial<AttachmentsVM> = {},
): AttachmentsVM {
  return {
    attachments: [],
    cameraDenied: false,
    canAttach: true,
    canWrite: true,
    confirming: undefined,
    errorKey: undefined,
    isLoading: false,
    isPhone: false,
    isRemoving: false,
    languageTag: "en-US",
    limitReached: false,
    limits: {
      imageMaxSide: 2400,
      maxBytes: 15728640,
      maxPerBooking: 10,
      quota: { limitBytes: 1073741824, usedBytes: 0, warn: false },
    },
    maxCount: 10,
    menuFor: undefined,
    notices: [],
    onAdd: jest.fn(),
    onCamera: jest.fn(),
    onConfirmDelete: jest.fn(),
    onDeleteCancel: jest.fn(),
    onDeleteRequest: jest.fn(),
    onDismissNotice: jest.fn(),
    onDismissUpload: jest.fn(),
    onDropFiles: jest.fn(),
    onFile: jest.fn(),
    onGallery: jest.fn(),
    onMenu: jest.fn(),
    onMenuClose: jest.fn(),
    onMoveLeft: jest.fn(),
    onMoveRight: jest.fn(),
    onOpen: jest.fn(),
    onOpenSettings: jest.fn(),
    onRename: jest.fn(),
    onRetry: jest.fn(),
    onSheetClose: jest.fn(),
    quotaWarn: undefined,
    sheetOpen: false,
    uploads: [],
    ...overrides,
  };
}

// Spec 152: one attachment and the view model of the attachments block with nothing happening.
export function bookingAttachmentFixture(
  overrides: Partial<BookingAttachment> = {},
): BookingAttachment {
  return {
    contentType: "application/pdf",
    createdAt: "2027-01-10T14:02:11Z",
    extension: "pdf",
    id: "att-1",
    name: "Boarding pass",
    position: 0,
    sizeBytes: 188416,
    uploadedBy: { id: "user-1", name: "Ana" },
    ...overrides,
  };
}

export function bookingDetailFixture(
  overrides: Partial<BookingDetail> = {},
): BookingDetail {
  return {
    canWrite: true,
    item: bookingFixture(),
    payments: [
      {
        approx: false,
        canUnlink: true,
        currency: "BRL",
        date: "2027-04-02",
        description: "Hotel deposit",
        groupId: "tx-1",
        groupType: TripGroupType.SINGLE,
        readOnly: false,
        state: "PAID",
        value: 228000,
        valueInBooking: 228000,
      },
    ],
    ...overrides,
  };
}

// Spec 151: a lodging booking on the trip fixture (2027-04-12 to 2027-04-26), Paid R$ 2.280 of R$ 3.420.
export function bookingFixture(
  overrides: Partial<TripBooking> = {},
): TripBooking {
  return {
    confirmationCode: "HB-55120",
    end: { date: "2027-04-16", time: "11:00" },
    id: "book-1",
    itineraryDays: [2, 5],
    kind: BookingKind.LODGING,
    outsideTrip: false,
    payAtProperty: false,
    payments: {
      approx: false,
      count: 1,
      leftToPay: 114000,
      paid: 228000,
      scheduled: 0,
    },
    start: { date: "2027-04-13", time: "15:00" },
    status: BookingStatus.CONFIRMED,
    supplier: "Hotel Alfama",
    title: "Hotel Alfama Lisboa",
    total: { amount: 342000, currency: "BRL" },
    travelers: { all: true },
    ...overrides,
  };
}

export function bookingsPageFixture(
  overrides: Partial<TripBookingsPage> = {},
): TripBookingsPage {
  const items = [
    bookingFixture(),
    bookingFixture({
      confirmationCode: "TP 88",
      end: undefined,
      flightNumber: "TP 88",
      from: "GRU",
      id: "book-2",
      itineraryDays: [1],
      kind: BookingKind.FLIGHT,
      payments: { approx: false, count: 0, paid: 0, scheduled: 0 },
      start: { date: "2027-04-12", time: "08:10" },
      status: BookingStatus.TO_BOOK,
      title: "GRU → LIS · TP 88",
      to: "LIS",
      total: undefined,
    }),
  ];

  return {
    canWrite: true,
    items,
    preview: items,
    totals: {
      approx: false,
      count: 2,
      leftToPayBrl: 114000,
      paidBrl: 228000,
      payAtProperty: 0,
      toBook: 1,
      totalBrl: 342000,
    },
    ...overrides,
  };
}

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

export function checklistFixture(
  overrides: Partial<TripChecklist> = {},
): TripChecklist {
  return {
    canWrite: true,
    counts: { done: 1, dueSoon: 1, late: 1, noDeadline: 1, total: 4 },
    items: [
      checklistItemFixture({
        daysBefore: 90,
        dueDate: "2026-11-12",
        id: "ci-1",
        state: ChecklistState.LATE,
        title: "Passport valid for 6 months",
        travelerId: "tr-1",
      }),
      checklistItemFixture({
        daysBefore: 60,
        dueDate: "2026-12-12",
        group: ChecklistGroup.HEALTH,
        id: "ci-2",
        state: ChecklistState.DUE_SOON,
        title: "Travel insurance",
      }),
      checklistItemFixture({
        group: ChecklistGroup.MONEY,
        id: "ci-3",
        title: "Set the budget",
      }),
      checklistItemFixture({
        daysBefore: 7,
        doneAt: "2026-12-05T13:10:00.000Z",
        doneBy: "u-1",
        group: ChecklistGroup.CONNECTIVITY,
        id: "ci-4",
        state: ChecklistState.DONE,
        title: "eSIM",
      }),
    ],
    lookups: {
      travelers: [
        { id: "tr-1", kind: "MEMBER", name: "Ana" },
        { id: "tr-2", kind: "GUEST", name: "João" },
      ],
      users: [{ id: "u-1", name: "Ana" }],
    },
    nextDue: "2026-11-12",
    suggestedPreset: "INTERNATIONAL",
    ...overrides,
  };
}

export function checklistItemFixture(
  overrides: Partial<ChecklistItem> = {},
): ChecklistItem {
  return {
    group: ChecklistGroup.DOCUMENTS,
    id: "ci-0",
    state: ChecklistState.NO_DEADLINE,
    title: "Item",
    ...overrides,
  };
}

export function checklistTemplatesFixture(
  overrides: Partial<ChecklistTemplatesResult> = {},
): ChecklistTemplatesResult {
  return {
    items: [
      {
        canWrite: true,
        id: "tp-1",
        itemCount: 3,
        name: "Europe with kids",
        ownerId: "u-1",
        ownerType: OwnerType.USER,
      },
    ],
    presets: [
      {
        items: [
          {
            daysBefore: 90,
            group: ChecklistGroup.DOCUMENTS,
            perTraveler: true,
            title: "Passport valid for 6 months",
          },
          {
            daysBefore: 7,
            group: ChecklistGroup.MONEY,
            perTraveler: false,
            title: "Tell the bank about the trip",
          },
        ],
        key: "INTERNATIONAL",
        name: "International",
      },
      { items: [], key: "DOMESTIC", name: "Domestic" },
    ],
    ...overrides,
  };
}

// Spec 148: the report and the comparison.
export function compareFixture(
  overrides: Partial<TripCompare> = {},
): TripCompare {
  return {
    categories: [
      {
        amounts: { a: 1036000, b: 520000 },
        key: "transport",
        marks: { highest: "a", lowest: "b" },
        name: "Transport",
        perDay: { a: 69066, b: 52000 },
      },
    ],
    marks: {
      budgetUsedBp: null,
      perDay: { highest: "a", lowest: "b" },
      perPerson: { highest: "a", lowest: "b" },
      perPersonPerDay: { highest: "b", lowest: "a" },
      total: { highest: "a", lowest: "b" },
    },
    trips: [
      {
        budgetUsedBp: 9477,
        days: 15,
        id: "a",
        name: "Portugal",
        partial: false,
        perDay: 189533,
        perPerson: 710750,
        perPersonPerDay: 47383,
        status: TripStatus.DONE,
        total: 2843000,
        travelers: 4,
      },
      {
        budgetUsedBp: null,
        days: 10,
        id: "b",
        name: "Nordeste",
        partial: false,
        perDay: 149000,
        perPerson: 372500,
        perPersonPerDay: 37250,
        status: TripStatus.DONE,
        total: 1490000,
        travelers: 4,
      },
    ],
    ...overrides,
  };
}

// Spec 162: USD 500 bought for R$ 2,810 into one cash wallet, a plan of USD 1,500 (the numbers of the spec example).
export function currencyViewFixture(
  overrides: Partial<CurrencyView> = {},
): CurrencyView {
  return {
    average: "5.620000",
    currency: "USD",
    diffBp: -157,
    exchangeResult: null,
    held: 50000,
    heldBrl: 281000,
    leftover: null,
    plan: {
      alertRate: "5.500000",
      bought: 50000,
      finished: false,
      left: 100000,
      monthsLeft: 5,
      perMonth: 20000,
      target: 150000,
    },
    purchases: [
      {
        date: "2026-10-15",
        fee: 0,
        fromAccountName: "Checking",
        paid: 281000,
        rate: "5.620000",
        received: 50000,
        toAccountId: "wallet-1",
        transferId: "tr-1",
        waitingAmount: false,
      },
    ],
    readOnly: false,
    todayRate: "5.710000",
    todayRateDate: "2026-12-15",
    unmarkedTripTransfers: 0,
    wallets: [
      {
        accountId: "wallet-1",
        archived: false,
        average: "5.620000",
        balance: 50000,
        name: "Dólares",
        openingBalance: 0,
        openingRate: null,
        openingRateManual: false,
        owner: "USER",
        ownerName: null,
        purchaseCount: 1,
        type: "CASH",
      },
    ],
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
    wallets: [],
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
    currency: "EUR",
    day,
    errorKey: undefined,
    hasBudget: true,
    isHidden: false,
    isLoading: false,
    languageTag: "en-US",
    onAdd: jest.fn(),
    onCountCash: jest.fn(),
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
    bookings: [],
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

// Spec 150: the trip fixture runs from 2027-04-12 to 2027-04-26; Day 1 holds a timed place and a free item, Day 2 a
// place twice in a row is not used, Day 3 is empty and one item is outside the dates.
export function itineraryFixture(
  overrides: Partial<Itinerary> = {},
): Itinerary {
  return {
    bookings: [],
    canWrite: true,
    categories: [
      {
        archived: false,
        color: "tone-food",
        icon: "food",
        id: "cat-1",
        name: "Food",
      },
    ],
    counts: { days: 3, items: 3, outside: 1, planned: 2, toSchedule: 1 },
    days: [
      {
        date: "2027-04-12",
        destinationId: "d-1",
        items: [
          {
            id: "item-1",
            kind: ItineraryItemKind.PLACE,
            placeId: "place-1",
            startTime: "09:30",
          },
          {
            id: "item-2",
            kind: ItineraryItemKind.NOTE,
            title: "Check-out",
          },
        ],
        number: 1,
        title: "Arrival",
      },
      {
        date: "2027-04-13",
        items: [
          {
            id: "item-3",
            kind: ItineraryItemKind.PLACE,
            placeId: "place-2",
          },
        ],
        number: 2,
      },
      { date: "2027-04-14", items: [], number: 3 },
    ],
    outside: [
      {
        date: "2027-05-02",
        items: [
          { id: "item-4", kind: ItineraryItemKind.NOTE, title: "Late lunch" },
        ],
      },
    ],
    places: [
      {
        categoryId: "cat-1",
        destinationId: "d-1",
        id: "place-1",
        name: "Livraria Lello",
        priority: PlacePriority.MUST,
        visitedOn: "2027-04-12",
      },
      {
        destinationId: "d-2",
        id: "place-2",
        name: "Torre de Belém",
        priority: PlacePriority.WANT,
      },
      {
        id: "place-3",
        name: "Time Out Market",
        priority: PlacePriority.MAYBE,
      },
    ],
    toSchedule: ["place-3"],
    ...overrides,
  };
}

export function itinerarySummaryFixture(
  overrides: Partial<ItinerarySummary> = {},
): ItinerarySummary {
  const full = itineraryFixture();

  return {
    bookings: [],
    canWrite: true,
    categories: full.categories,
    counts: full.counts,
    dayCounts: { "2027-04-12": 2, "2027-04-13": 1, "2027-05-02": 1 },
    places: full.places,
    preview: full.days.slice(0, 2),
    tomorrowFirst: { name: "Torre de Belém", startTime: "09:00" },
    ...overrides,
  };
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
export function packingFixture(
  overrides: Partial<TripPacking> = {},
): TripPacking {
  return {
    canWrite: true,
    categories: [
      {
        key: "clothes",
        name: "Clothes",
        packed: 1,
        preset: "CLOTHES",
        total: 2,
      },
      {
        key: "toiletries",
        name: "Toiletries",
        packed: 0,
        preset: "TOILETRIES",
        total: 1,
      },
    ],
    counts: { packed: 1, toBuy: 1, total: 3 },
    items: [
      packingItemFixture({
        effectiveQuantity: 7,
        id: "pk-1",
        name: "Socks",
        packedAt: "2026-12-05T13:10:00.000Z",
        packedBy: "u-1",
        quantity: 1,
        quantityMax: 7,
        quantityMode: PackingQuantityMode.PER_DAY,
        travelerId: "tr-1",
      }),
      packingItemFixture({ id: "pk-2", name: "Belt" }),
      packingItemFixture({
        category: "Toiletries",
        categoryKey: "toiletries",
        id: "pk-3",
        name: "Sunscreen",
        toBuy: true,
      }),
    ],
    lookups: {
      travelers: [
        { id: "tr-1", isMe: true, kind: "MEMBER", name: "Ana" },
        { id: "tr-2", isMe: false, kind: "GUEST", name: "João" },
      ],
      users: [{ id: "u-1", name: "Ana" }],
    },
    tripDays: 15,
    ...overrides,
  };
}
export function packingItemFixture(
  overrides: Partial<PackingItem> = {},
): PackingItem {
  return {
    category: "Clothes",
    categoryKey: "clothes",
    id: "pk-0",
    name: "Item",
    quantityMode: PackingQuantityMode.NONE,
    toBuy: false,
    ...overrides,
  };
}

export function packingTemplatesFixture(): PackingTemplatesResult {
  return {
    items: [
      {
        canWrite: true,
        categoryCount: 2,
        id: "pt-1",
        itemCount: 5,
        name: "My bag",
        ownerId: "u-1",
        ownerType: OwnerType.USER,
      },
    ],
    presets: [
      {
        items: [
          {
            category: "Clothes",
            name: "Socks",
            perTraveler: false,
            quantity: 4,
            quantityMode: PackingQuantityMode.FIXED,
          },
          {
            category: "Toiletries",
            name: "Toothbrush",
            perTraveler: false,
            quantityMode: PackingQuantityMode.NONE,
          },
        ],
        key: "BASIC",
        name: "Basic bag",
      },
    ],
  };
}

export function placeCategoriesFixture(
  overrides: Partial<PlaceCategoriesResult> = {},
): PlaceCategoriesResult {
  return {
    items: [
      {
        archived: false,
        color: "tone-food",
        icon: "food",
        id: "cat-1",
        name: "Food",
        placeCount: 2,
      },
      {
        archived: true,
        color: "tone-tour",
        icon: "tour",
        id: "cat-2",
        name: "Tours",
        placeCount: 0,
      },
    ],
    readOnly: false,
    suggestions: [
      { color: "tone-beach", icon: "beach", key: "BEACH", name: "Beach" },
    ],
    ...overrides,
  };
}

// Spec 149: places of a trip, the places visited and the place categories.
export function placeFixture(overrides: Partial<TripPlace> = {}): TripPlace {
  return {
    id: "place-1",
    name: "Livraria Lello",
    priority: PlacePriority.WANT,
    ...overrides,
  };
}

export function placesPageFixture(
  overrides: Partial<TripPlacesPage> = {},
): TripPlacesPage {
  return {
    canWrite: true,
    categories: [
      {
        archived: false,
        color: "tone-food",
        icon: "food",
        id: "cat-1",
        name: "Food",
      },
    ],
    counts: { must: 1, total: 3, visited: 1 },
    estimate: { brl: 13180, missing: [], stillToVisit: false },
    items: [
      placeFixture({
        categoryId: "cat-1",
        cost: { amount: 1500, currency: "EUR" },
        destinationId: "d-2",
        id: "place-1",
        name: "Livraria Lello",
        openingHours: "9-19",
        priority: PlacePriority.MUST,
      }),
      placeFixture({
        destinationId: "d-1",
        id: "place-2",
        name: "Torre de Belém",
        visit: { rating: 4, recommend: true, visitedOn: "2027-04-14" },
      }),
      placeFixture({
        id: "place-3",
        name: "Mercado",
        priority: PlacePriority.MAYBE,
      }),
    ],
    ...overrides,
  };
}

export function reportFixture(overrides: Partial<TripReport> = {}): TripReport {
  return {
    budget: {
      lines: [
        {
          actual: 864000,
          budgeted: 900000,
          categoryId: "air",
          difference: -36000,
          lineId: "line-1",
          state: "WARNING",
        },
        {
          actual: 561000,
          budgeted: 500000,
          categoryId: "food",
          difference: 61000,
          lineId: "line-2",
          state: "OVER",
        },
      ],
      other: {
        actual: 159000,
        budgeted: 300000,
        difference: -141000,
        state: "OK",
      },
      total: 3000000,
      usedBp: 9477,
    },
    categories: [
      {
        amount: 1036000,
        bp: 3644,
        categoryId: "transport",
        children: [{ amount: 864000, categoryId: "air" }],
      },
      { amount: 561000, bp: 1973, categoryId: "food", children: [] },
      { amount: 26000, bp: 91, categoryId: null, children: [] },
    ],
    closedAt: null,
    currencies: [
      { brl: 1788000, currency: "BRL", original: 1788000, rate: null },
      { brl: 1055000, currency: "EUR", original: 172300, rate: "6.1230" },
    ],
    days: [
      { amount: 98000, date: "2027-04-12" },
      { amount: 56000, date: "2027-04-13" },
    ],
    exchangeResult: null,
    iofPaid: 0,
    lookups: {
      categories: [
        {
          color: "tint-a",
          icon: "airplane",
          id: "transport",
          name: "Transport",
          parentId: null,
        },
        {
          color: "tint-b",
          icon: "silverware",
          id: "food",
          name: "Food",
          parentId: null,
        },
        {
          color: "tint-a",
          icon: "airplane",
          id: "air",
          name: "Flights",
          parentId: "transport",
        },
      ],
      users: [{ id: "u-2", name: "Bruno" }],
    },
    partial: false,
    payers: [
      { amount: 2131000, bp: 7495, kind: "FAMILY", userId: null },
      { amount: 470000, bp: 1653, kind: "USER", userId: "u-2" },
    ],
    phases: {
      after: 26000,
      before: 1662000,
      during: 1155000,
      duringPerDay: 77000,
    },
    summary: {
      approxMissing: 2,
      averageSoFar: null,
      days: 15,
      estimated: 124000,
      perDay: 189533,
      perPerson: 710750,
      perPersonPerDay: 47383,
      plannedStillToCome: 215000,
      total: 2843000,
    },
    trip: {
      currency: "EUR",
      endDate: "2027-04-26",
      id: "trip-1",
      name: "Portugal trip",
      startDate: "2027-04-12",
      status: TripStatus.DONE,
      travelerCount: 4,
    },
    ...overrides,
  };
}

// Spec 161: a goal following the budget with a savings account and a CDB (the numbers of the spec example).
export function savingsGoalFixture(
  overrides: Partial<SavingsGoal> = {},
): SavingsGoal {
  return {
    alreadyPaid: 380000,
    deadline: "2027-10-09",
    followBudget: true,
    id: "goal-1",
    left: 880000,
    monthsLeft: 11,
    percentBp: 4133,
    perMonth: 80000,
    previousMonth: null,
    readOnly: false,
    result: null,
    saved: 240000,
    sources: [
      {
        accountId: "acc-1",
        accountType: "SAVINGS",
        archived: false,
        cap: null,
        counted: 160000,
        currency: "BRL",
        id: "src-1",
        kind: "ACCOUNT",
        name: "Trip piggy bank",
        rateMissing: false,
        value: 160000,
      },
      {
        archived: false,
        assetClass: "FIXED_INCOME",
        assetId: "ast-1",
        cap: null,
        counted: 80000,
        id: "src-2",
        kind: "ASSET",
        name: "Trip CDB",
        rateMissing: false,
        value: 80000,
        valueKind: "NET_ESTIMATE",
      },
    ],
    state: "ON_TRACK",
    target: 1500000,
    targetSource: "BUDGET",
    thisMonth: 45000,
    transfer: {
      amount: 60000,
      belowNeed: true,
      dayOfMonth: 5,
      endDate: "2027-10-05",
      fromAccountName: "Checking",
      nextTransferId: "tr-1",
      recurrenceId: "rec-1",
      toAccountName: "Trip piggy bank",
    },
    ...overrides,
  };
}

export function savingsResultFixture(
  overrides: Partial<SavingsGoalResult> = {},
): SavingsGoalResult {
  return {
    goal: savingsGoalFixture(),
    readOnly: false,
    transferUnlinked: false,
    ...overrides,
  };
}

export function settlementFixture(
  overrides: Partial<TripSettlement> = {},
): TripSettlement {
  return {
    amount: 50000,
    amountBrl: 50000,
    canEdit: true,
    currency: "BRL",
    date: "2027-03-22",
    financeMode: "NONE",
    from: "TRAVELER:tr-2",
    fromTravelerIds: ["tr-2"],
    fxRate: null,
    fxRateSource: null,
    id: "s-1",
    internal: false,
    kind: "PAYMENT",
    note: null,
    to: "HOUSEHOLD",
    toTravelerIds: ["tr-1"],
    transaction: null,
    ...overrides,
  };
}

// Spec 159: a split with the household (Ana) and one guest (João), and one item of each state.
export function splitFixture(overrides: Partial<TripSplit> = {}): TripSplit {
  return {
    available: true,
    counts: { guestExpenses: 1, ours: 1, shared: 2, undecided: 2 },
    defaultRule: "EQUAL_ALL",
    enabled: true,
    groups: [
      {
        key: "HOUSEHOLD",
        name: null,
        net: 183000,
        paid: 385000,
        paidOut: 0,
        received: 0,
        settled: false,
        share: 202000,
        splitNet: 183000,
        travelerIds: ["tr-1"],
      },
      {
        key: "TRAVELER:tr-2",
        name: null,
        net: -94000,
        paid: 100000,
        paidOut: 0,
        received: 0,
        settled: false,
        share: 194000,
        splitNet: -94000,
        travelerIds: ["tr-2"],
      },
    ],
    missingRate: [],
    people: [
      { paid: 385000, share: 202000, travelerId: "tr-1" },
      { paid: 100000, share: 194000, travelerId: "tr-2" },
    ],
    totals: {
      divided: 497000,
      estimatedCount: 1,
      householdCost: 636700,
      paidByOthers: 112000,
      projectedShared: 0,
    },
    ...overrides,
  };
}

export function splitItemFixture(
  overrides: Partial<SplitItem> = {},
): SplitItem {
  return {
    amountBrl: 75000,
    amountsAdjusted: false,
    categoryId: null,
    date: "2027-03-14",
    description: "Jantar",
    estimated: false,
    mode: "EQUAL",
    ourShare: 37500,
    parts: null,
    payer: "HOUSEHOLD",
    people: [
      { amount: null, part: 37500, travelerId: "tr-1", weight: null },
      { amount: null, part: 37500, travelerId: "tr-2", weight: null },
    ],
    projected: false,
    state: "SHARED",
    target: { id: "tx-1", kind: "TRANSACTION" },
    ...overrides,
  };
}

export function tripFixture(overrides: Partial<Trip> = {}): Trip {
  return {
    closingAvailable: false,
    color: DEFAULT_TRIP_COLOR,
    currency: "EUR",
    destinations: [
      { countryCode: "PT", id: "d-1", name: "Lisbon" },
      { countryCode: "PT", id: "d-2", name: "Porto" },
    ],
    endDate: "2027-04-26",
    estimate: null,
    icon: "airplane",
    id: "trip-1",
    name: "Portugal trip",
    notes: null,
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
export function visitedPlaceFixture(
  overrides: Partial<VisitedPlace> = {},
): VisitedPlace {
  return {
    categoryId: "cat-1",
    countryCode: "PT",
    destinationName: "Porto",
    id: "place-1",
    name: "Livraria Lello",
    tripId: "trip-1",
    tripName: "Portugal trip",
    visit: { rating: 5, recommend: true, visitedOn: "2027-04-20" },
    ...overrides,
  };
}

// Spec 158: the weather of a trip: two forecast days and a typical one, a day without a city.
export function weatherFixture(
  overrides: Partial<TripWeather> = {},
): TripWeather {
  return {
    cityMode: "ITINERARY",
    days: [
      {
        apparentMax: 13,
        condition: "RAIN",
        date: "2027-04-12",
        destinationId: "d-1",
        kind: "FORECAST",
        max: 15,
        min: 10,
        periods: [
          { key: "MORNING", rainChance: 60, temp: 11 },
          { key: "AFTERNOON", rainChance: 80, temp: 15 },
          { key: "NIGHT", rainChance: 40, temp: 12 },
        ],
        precipitationMm: 4.2,
        rainChance: 80,
        sunrise: "07:31",
        sunset: "18:12",
        uvMax: 2,
        windMaxKmh: 28,
      },
      {
        condition: "CLEAR",
        date: "2027-04-13",
        destinationId: "d-2",
        kind: "FORECAST",
        max: 18,
        min: 11,
        periods: [],
        rainChance: 10,
      },
      {
        condition: "CLOUDY",
        date: "2027-04-14",
        destinationId: "d-2",
        forecastFrom: "2027-03-30",
        kind: "TYPICAL",
        max: 14,
        maxRange: [11, 18],
        min: 7,
        precipitationMm: 2.8,
        rainChance: 45,
        sunrise: "07:38",
        sunset: "18:20",
        windMaxKmh: 22,
        years: [2016, 2025],
      },
    ],
    destinations: [
      {
        countryCode: "PT",
        geoLabel: "Lisboa, Lisboa, Portugal",
        geoStatus: "RESOLVED",
        id: "d-1",
        name: "Lisbon",
      },
      {
        countryCode: "PT",
        geoLabel: "Porto, Porto, Portugal",
        geoStatus: "RESOLVED",
        id: "d-2",
        name: "Porto",
      },
    ],
    fetchedAt: "2027-04-01T11:00:00.000Z",
    stale: false,
    summaries: [
      {
        days: 2,
        destinationId: "d-1",
        kind: "FORECAST",
        max: 15,
        min: 10,
        rainDays: 1,
      },
      {
        days: 1,
        destinationId: "d-2",
        kind: "TYPICAL",
        max: 14,
        min: 7,
        rainDays: 0,
      },
    ],
    truncated: false,
    unavailable: false,
    ...overrides,
  };
}

import { TripStatus } from "@domain/entities/travel/TripEntities";
import {
  TripHome,
  TripHomeCard,
  TripHomeTrip,
} from "@domain/entities/travel/TripHomeEntities";
import { ItineraryItemKind } from "@domain/entities/travel/TripItineraryEntities";

export function afterCard(over: Partial<TripHomeCard> = {}): TripHomeCard {
  return {
    after: {
      approxMissing: 0,
      bookingsLeftToPay: 38000,
      budget: { total: 700000, usedBp: 9171 },
      daysSinceEnd: 2,
      estimatedCount: 3,
      lines: [],
      totalApproxBrl: 642000,
    },
    moment: "AFTER",
    trip: tripFixture({
      endDate: "2027-04-12",
      status: TripStatus.IN_PROGRESS,
    }),
    ...over,
  };
}

export function beforeCard(over: Partial<TripHomeCard> = {}): TripHomeCard {
  return {
    before: {
      daysToStart: 46,
      lines: [
        { kind: "BOOKINGS", leftToPay: 124000, toBook: 2 },
        { kind: "BUDGET", total: 1800000, usedBp: 3500 },
        { kind: "ITINERARY", plannedDays: 5, totalDays: 11 },
        { count: 12, kind: "PLACES", mustCount: 4 },
      ],
      started: false,
    },
    moment: "BEFORE",
    trip: tripFixture({ status: TripStatus.PLANNING }),
    ...over,
  };
}

export function duringCard(over: Partial<TripHomeCard> = {}): TripHomeCard {
  return {
    during: {
      bookings: [
        {
          confirmationCode: "ABC123",
          id: "b1",
          kind: "LODGING",
          status: "CONFIRMED",
          title: "Hotel Alfama",
        } as never,
      ],
      cityDestinationId: "d2",
      day: {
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
        categories: [],
        date: "2027-04-14",
        dayNumber: 3,
        days: [],
        daysLeft: 7,
        exhaustedBy: null,
        fallback: null,
        outsideDaily: { categoryIds: [], spentToday: 0 },
        readOnly: false,
        state: "OK",
        today: { count: 0, rows: [] },
        totalDays: 10,
        wallets: [],
      },
      dayNumber: 3,
      itinerary: {
        items: [
          {
            bookingId: "b1",
            id: "i1",
            kind: ItineraryItemKind.BOOKING,
            startTime: "14:00",
          },
          {
            id: "i2",
            kind: ItineraryItemKind.PLACE,
            placeId: "p1",
            startTime: "16:00",
          },
          { id: "i3", kind: ItineraryItemKind.NOTE, title: "Walk" },
        ],
        moreCount: 2,
        nextBooking: {
          bookingId: "b1",
          date: "2027-04-15",
          event: "END" as never,
          time: "11:00",
        },
        tomorrowFirst: { name: "Museum", startTime: "09:00" },
      },
      places: [{ id: "p1", name: "Belem Tower", priority: "MUST" } as never],
      totalDays: 10,
    },
    moment: "DURING",
    trip: tripFixture(),
    ...over,
  };
}

export function homeFixture(
  cards: TripHomeCard[],
  over: Partial<TripHome> = {},
): TripHome {
  return { cards, moreCount: 0, placement: "TOP", ...over };
}

export function tripFixture(over: Partial<TripHomeTrip> = {}): TripHomeTrip {
  return {
    canWrite: true,
    color: "#0E7490",
    currency: "EUR",
    destinations: [
      { countryCode: "PT", id: "d1", name: "Lisbon" },
      { countryCode: "PT", id: "d2", name: "Porto" },
      { countryCode: "ES", id: "d3", name: "Madrid" },
    ],
    endDate: "2027-04-21",
    icon: "airplane",
    id: "trip-1",
    name: "Portugal",
    startDate: "2027-04-12",
    status: TripStatus.IN_PROGRESS,
    ...over,
  };
}

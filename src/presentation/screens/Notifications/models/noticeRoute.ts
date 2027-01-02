import { buildModalPath } from "@screens/Navigation/models/modalPath";

export interface NoticeTarget {
  params?: Record<string, string>;
  pathname: string;
}

const STOCK_ITEM = /^\/stock\/items\/([^/?]+)(?:\?(.*))?$/;
const TRANSACTION = /^\/finance\/transactions\/([^/?]+)$/;
const INVOICE = /^\/credit-cards\/([^/]+)\/invoices\/(\d{4}-\d{2})$/;
const OCCURRENCE = /^\/finance\/recurrences\//;
const ROUTINE_TODAY = /^\/routines\/today(?:\?(.*))?$/;
const ROUTINE_OVERDUE = /^\/routines\/overdue(?:\?(.*))?$/;
// Spec 189: the points notices open the section (`family`, `request`) or the ledger (`family`).
const ROUTINE_POINTS = /^\/routines\/points(\/ledger)?(?:\?(.*))?$/;
const DATA_SOURCES = "/investments/data-sources";
const TRAVEL_TRIP = /^\/travel\/trip\/([^/?]+)(\/[a-z]+)?(?:\?(.*))?$/;

// Spec 124 FR 20: the `route` of a notice item is a stable backend path; the app opens its own screen for it.
// The stock item and the transaction open their modal over their section, an invoice its detail, and a projected
// occurrence (no screen of its own) the transactions list. Anything else lands on the notice center.
export function resolveNoticeTarget(route: string): NoticeTarget {
  const stock = STOCK_ITEM.exec(route);

  if (stock) {
    const query = new URLSearchParams(stock[2] ?? "");
    const ownerId = query.get("ownerId");

    return {
      params: { itemId: stock[1], ...(ownerId ? { ownerId } : {}) },
      pathname: buildModalPath("/stock", "add_new_stock_item"),
    };
  }

  const transaction = TRANSACTION.exec(route);

  if (transaction) {
    return {
      params: { id: transaction[1] },
      pathname: buildModalPath("/financial/transaction", "add_new_transaction"),
    };
  }

  const invoice = INVOICE.exec(route);

  if (invoice) {
    return {
      params: { cardId: invoice[1], month: invoice[2] },
      pathname: buildModalPath("/financial/cards", "invoice_detail"),
    };
  }

  // Spec 157: a travel notice opens the trip, its checklist or its bookings; the query tells the screen what to show
  // (`bookingId`, `add=expense`, `focus=today|budget`).
  const trip = TRAVEL_TRIP.exec(route);

  if (trip) {
    const params = Object.fromEntries(new URLSearchParams(trip[3] ?? ""));

    return {
      params: { id: trip[1], ...params },
      pathname: `/travel/trip/[id]${trip[2] ?? ""}`,
    };
  }

  // Spec 177: a routine swap notice opens Today on the date of the occurrence (and scrolls to the request).
  const routine = ROUTINE_TODAY.exec(route);

  if (routine) {
    const params = Object.fromEntries(new URLSearchParams(routine[1] ?? ""));

    return {
      params: Object.keys(params).length > 0 ? params : undefined,
      pathname: "/routines/today",
    };
  }

  // Spec 180: a turn alert opens Overdue with the person of the streak selected (`person=<memberId>`).
  const overdue = ROUTINE_OVERDUE.exec(route);

  if (overdue) {
    const params = Object.fromEntries(new URLSearchParams(overdue[1] ?? ""));

    return {
      params: Object.keys(params).length > 0 ? params : undefined,
      pathname: "/routines/overdue",
    };
  }

  const points = ROUTINE_POINTS.exec(route);

  if (points) {
    const params = Object.fromEntries(new URLSearchParams(points[2] ?? ""));

    return {
      params: Object.keys(params).length > 0 ? params : undefined,
      pathname: points[1] ? "/routines/points/ledger" : "/routines/points",
    };
  }

  // Spec 132: a data source warning opens the Data sources section.
  if (route === DATA_SOURCES) {
    return { pathname: DATA_SOURCES };
  }

  return {
    pathname: OCCURRENCE.test(route)
      ? "/financial/transaction"
      : "/notifications",
  };
}

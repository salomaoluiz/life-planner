type DevicePlatform = "ANDROID" | "IOS" | "WEB";
type NotificationItemState = "DUE_TODAY" | "OVERDUE" | "UPCOMING";
type NotificationKind = "REMINDER" | "SUMMARY" | "URGENT";
type NotificationLocale = "en-US" | "pt-BR";
type NotificationModule =
  | "FINANCE"
  | "INVESTMENT"
  | "ROUTINE"
  | "STOCK"
  | "TRAVEL";
// Spec 124: the notice center, the preferences and the devices. Same enum values as the API.
type NotificationType =
  | "FINANCE_BILL_DUE"
  | "FINANCE_INVOICE_DUE"
  | "INVESTMENT_REVIEW_DUE"
  | "MARKET_DATA_SOURCE"
  | "ROUTINE_SWAP"
  | "STOCK_EXPIRING"
  | "STOCK_OPENED_EXPIRING"
  | "TRAVEL_BOOKING"
  | "TRAVEL_BUDGET"
  | "TRAVEL_CLOSING"
  | "TRAVEL_DAY_EXPENSES"
  | "TRAVEL_FX_ALERT"
  | "TRAVEL_PREPARATION"
  | "TRAVEL_STATUS";
type PushProvider = "EXPO" | "WEB_PUSH";

const NOTIFICATION_TYPES: NotificationType[] = [
  "STOCK_EXPIRING",
  "STOCK_OPENED_EXPIRING",
  "FINANCE_BILL_DUE",
  "FINANCE_INVOICE_DUE",
  "MARKET_DATA_SOURCE",
  "INVESTMENT_REVIEW_DUE",
  "TRAVEL_BOOKING",
  "TRAVEL_PREPARATION",
  "TRAVEL_STATUS",
  "TRAVEL_DAY_EXPENSES",
  "TRAVEL_BUDGET",
  "TRAVEL_FX_ALERT",
  "TRAVEL_CLOSING",
  "ROUTINE_SWAP",
];

// Spec 157: the types of the "Trips" card of the settings.
const TRAVEL_TYPES: NotificationType[] = [
  "TRAVEL_BOOKING",
  "TRAVEL_PREPARATION",
  "TRAVEL_STATUS",
  "TRAVEL_DAY_EXPENSES",
  "TRAVEL_BUDGET",
  "TRAVEL_FX_ALERT",
  "TRAVEL_CLOSING",
];

// Spec 177: the types of the "Routines" card of the settings.
const ROUTINE_TYPES: NotificationType[] = ["ROUTINE_SWAP"];

interface NotificationDeviceEntity {
  enabled: boolean;
  // Spec 131: what the confirmations say about a Web Push device (absent for native devices).
  hasDeliveries?: boolean;
  id: string;
  lastDeliveredAt?: null | string;
  lastSeenAt: string;
  name: string;
  platform: DevicePlatform;
  provider: PushProvider;
  unconfirmedSince?: null | string;
}

interface NotificationEntity {
  createdAt: string;
  id: string;
  // Spec 135 follow-up: the API sends at most 50 items per notice; this is the real total.
  itemCount: number;
  items: NotificationItemEntity[];
  kind: NotificationKind;
  localDate: string;
  readAt: null | string;
  title: string;
}

interface NotificationFilters {
  cursor?: string;
  module?: NotificationModule;
  unread?: boolean;
}

interface NotificationItemEntity {
  dueDate: string;
  route: string;
  snapshot: NotificationSnapshot;
  state: NotificationItemState;
  type: NotificationType;
}

interface NotificationPageEntity {
  items: NotificationEntity[];
  nextCursor: null | string;
}

interface NotificationPreferencesEntity {
  billLeadDays: number;
  families: { enabled: boolean; familyId: string; name: string }[];
  invoiceLeadDays: number;
  locale: NotificationLocale;
  quietEnd: string;
  quietStart: string;
  summaryTime: string;
  tickMinutes: number;
  timeZone: string;
  types: Record<NotificationType, boolean>;
}

interface NotificationPreferencesPatch {
  billLeadDays?: number;
  families?: { enabled: boolean; familyId: string }[];
  invoiceLeadDays?: number;
  quietEnd?: string;
  quietStart?: string;
  summaryTime?: string;
  types?: Partial<Record<NotificationType, boolean>>;
}

interface NotificationSnapshot {
  accountName?: string;
  // Spec 177: what a routine swap notice shows without reading the request again.
  actorName?: string;
  // Spec 157: what a travel notice shows without reading the trip again.
  anticipated?: boolean;
  bookingId?: string;
  bookingKind?: string;
  cardName?: string;
  code?: string;
  // Spec 132: `MARKET_DATA_SOURCE` notices carry the reason and its numbers.
  count?: number;
  currency?: string;
  description: string;
  // Spec 163: the due day of the invoice in a `TRAVEL_CLOSING` notice.
  dueDay?: string;
  event?: "END" | "START";
  eventLocal?: string;
  // Spec 162: the rate alert says what is left of the plan and the rate that triggered it.
  labels?: string[];
  labelsLate?: number[];
  left?: string;
  location?: string;
  more?: number;
  offsetKey?: string;
  ownerName?: string;
  percent?: number;
  quantity?: number;
  rate?: string;
  reason?: "BRAPI_EXHAUSTED" | "BRAPI_RESERVED" | "CLOSE_MISSING";
  requestId?: string;
  resetsOn?: string;
  swapEvent?: "ACCEPTED" | "CHANGED" | "REFUSED" | "REQUEST" | "TAKEN";
  swapKind?: "PASS" | "SWAP";
  taskName?: string;
  theirsName?: string;
  tripId?: string;
  tripName?: string;
  unit?: string;
  valueCents?: number;
  when?: string;
  yoursName?: string;
}

interface NotificationSummaryPreview {
  count: number;
  hasItems: boolean;
}

// Spec 131: a delivery the service worker could not confirm in time; the app sends it.
interface PendingDeliveryAck {
  ackToken: string;
  deliveryId: string;
  receivedAt: string;
}

interface RegisterNotificationDeviceInput {
  locale: NotificationLocale;
  name: string;
  platform: DevicePlatform;
  provider: PushProvider;
  timeZone: string;
  token: string;
  webKeys?: { auth: string; p256dh: string };
}

export { NOTIFICATION_TYPES, ROUTINE_TYPES, TRAVEL_TYPES };
export type {
  DevicePlatform,
  NotificationDeviceEntity,
  NotificationEntity,
  NotificationFilters,
  NotificationItemEntity,
  NotificationItemState,
  NotificationKind,
  NotificationLocale,
  NotificationModule,
  NotificationPageEntity,
  NotificationPreferencesEntity,
  NotificationPreferencesPatch,
  NotificationSnapshot,
  NotificationSummaryPreview,
  NotificationType,
  PendingDeliveryAck,
  PushProvider,
  RegisterNotificationDeviceInput,
};

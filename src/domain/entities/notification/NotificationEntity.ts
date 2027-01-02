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
  | "ROUTINE_ALERT"
  | "ROUTINE_COMMENT"
  | "ROUTINE_DAY"
  | "ROUTINE_POINTS"
  | "ROUTINE_REMINDER"
  | "ROUTINE_REPORT"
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
// Spec 180: what a routine notice item is about (the back writes it in the snapshot).
type RoutineNoticeEvent =
  | "DAY_HABITS"
  | "DAY_OVERDUE"
  | "DAY_TODAY"
  | "LATE"
  | "REMINDER"
  | "TURN";
type RoutineNoticeWhose = "ANY_MEMBER" | "MINE" | "PERSONAL" | "SEVERAL";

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
  "ROUTINE_POINTS",
  "ROUTINE_COMMENT",
  "ROUTINE_REMINDER",
  "ROUTINE_DAY",
  "ROUTINE_ALERT",
  "ROUTINE_REPORT",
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

// Spec 177 and 180: the types of the "Routines" card of the settings, in the order of the API group.
const ROUTINE_TYPES: NotificationType[] = [
  "ROUTINE_SWAP",
  "ROUTINE_POINTS",
  "ROUTINE_COMMENT",
  "ROUTINE_REMINDER",
  "ROUTINE_DAY",
  "ROUTINE_ALERT",
  "ROUTINE_REPORT",
];

// Spec 180 decision 17: the "New" chip of the three routine types shows until this day (30 days after the release).
const ROUTINE_TYPES_NEW_UNTIL = "2027-01-25";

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
  // Spec 191 FR 21: the progress of a goal task on a reminder or a late alert (`unit` is the API code, `unitLabel` the custom name).
  goal?: { goal: number; total: number; unit: string; unitLabel?: string };
  // Spec 162: the rate alert says what is left of the plan and the rate that triggered it.
  labels?: string[];
  labelsLate?: number[];
  // Spec 180: the "last chance today" flag of a routine summary line, and the routine notice fields.
  lastChance?: boolean;
  left?: string;
  location?: string;
  memberId?: string;
  memberName?: string;
  missedDates?: string[];
  mode?: "ASSIGNEE" | "ROTATION";
  more?: number;
  offsetKey?: string;
  ownerName?: string;
  partnerName?: string;
  percent?: number;
  quantity?: number;
  rate?: string;
  reason?: "BRAPI_EXHAUSTED" | "BRAPI_RESERVED" | "CLOSE_MISSING";
  requestId?: string;
  resetsOn?: string;
  routineEvent?: RoutineNoticeEvent;
  routineName?: string;
  swapEvent?: "ACCEPTED" | "CHANGED" | "REFUSED" | "REQUEST" | "TAKEN";
  swapKind?: "PASS" | "SWAP";
  taskId?: string;
  taskName?: string;
  theirsName?: string;
  timed?: number;
  timeOfDay?: string;
  tripId?: string;
  tripName?: string;
  unit?: string;
  valueCents?: number;
  when?: string;
  whose?: RoutineNoticeWhose;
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

export {
  NOTIFICATION_TYPES,
  ROUTINE_TYPES,
  ROUTINE_TYPES_NEW_UNTIL,
  TRAVEL_TYPES,
};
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
  RoutineNoticeEvent,
  RoutineNoticeWhose,
};

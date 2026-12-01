import {
  NotificationEntity,
  NotificationItemEntity,
} from "@domain/entities/notification/NotificationEntity";

import { dueLabelOf, formatMoney } from "./NoticeUIModel";

export interface TodaySummary {
  id: string;
  lines: TodaySummaryLine[];
  // Items past the lines shown.
  more: number;
  time: string;
  title: string;
}

export interface TodaySummaryLine {
  key: string;
  label: string;
  state: NotificationItemEntity["state"];
  // The amount and when it falls due, joined; "" when there is neither.
  value: string;
}

const MAX_LINES = 2;

// Spec 131 FR 14: today's SUMMARY notice (the user's local date) while it is unread and not dismissed on this device.
// `notices` is the unread page, newest first; `labels.dueToday` is the copy of an item that falls due today.
export function toTodaySummary(
  notices: NotificationEntity[],
  today: string,
  languageTag: string,
  labels: { dueToday: string },
  dismissedId: null | string,
): TodaySummary | undefined {
  const notice = notices.find(
    (entry) =>
      entry.kind === "SUMMARY" &&
      entry.localDate === today &&
      entry.readAt === null &&
      entry.id !== dismissedId,
  );

  if (!notice) {
    return undefined;
  }

  return {
    id: notice.id,
    lines: notice.items.slice(0, MAX_LINES).map((item, index) => ({
      key: `${notice.id}-${index}`,
      label: item.snapshot.description,
      state: item.state,
      value: [
        item.snapshot.valueCents === undefined
          ? ""
          : formatMoney(
              item.snapshot.valueCents,
              item.snapshot.currency ?? "BRL",
              languageTag,
            ),
        item.state === "DUE_TODAY"
          ? labels.dueToday
          : dueLabelOf(item, today, languageTag),
      ]
        .filter(Boolean)
        .join(" · "),
    })),
    more: Math.max(notice.items.length - MAX_LINES, 0),
    time: new Intl.DateTimeFormat(languageTag, {
      hour: "2-digit",
      hourCycle: "h23",
      minute: "2-digit",
    }).format(new Date(notice.createdAt)),
    title: notice.title,
  };
}

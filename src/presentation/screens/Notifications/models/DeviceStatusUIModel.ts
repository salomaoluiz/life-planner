import { NotificationDeviceEntity } from "@domain/entities/notification/NotificationEntity";

export type DeviceStatus =
  | { day: string; kind: "confirmed"; time: string }
  | { day: string; kind: "unconfirmed"; time: string }
  | { kind: "none" };

// `{{day}}` of the copy: "hoje", "ontem" or the date.
export function relativeDay(
  iso: string,
  now: Date,
  languageTag: string,
  labels: { today: string; yesterday: string },
): string {
  const date = new Date(iso);
  const diff = Math.round((dayStart(now) - dayStart(date)) / 86_400_000);

  if (diff === 0) {
    return labels.today.toLocaleLowerCase(languageTag);
  }

  if (diff === 1) {
    return labels.yesterday.toLocaleLowerCase(languageTag);
  }

  return new Intl.DateTimeFormat(languageTag, {
    day: "2-digit",
    month: "2-digit",
  }).format(date);
}

// Spec 131 FR 15: native devices have no status; an unconfirmed notice wins over an older confirmation; a Web Push
// device that never got a notice says so; one with notices still inside their resend window shows nothing yet.
export function toDeviceStatus(
  device: NotificationDeviceEntity,
  now: Date,
  languageTag: string,
  labels: { today: string; yesterday: string },
): DeviceStatus | undefined {
  if (device.hasDeliveries === undefined) {
    return undefined;
  }

  function when(iso: string) {
    return {
      day: relativeDay(iso, now, languageTag, labels),
      time: new Intl.DateTimeFormat(languageTag, {
        hour: "2-digit",
        hourCycle: "h23",
        minute: "2-digit",
      }).format(new Date(iso)),
    };
  }

  if (device.unconfirmedSince) {
    return { kind: "unconfirmed", ...when(device.unconfirmedSince) };
  }

  if (device.lastDeliveredAt) {
    return { kind: "confirmed", ...when(device.lastDeliveredAt) };
  }

  return device.hasDeliveries ? undefined : { kind: "none" };
}

function dayStart(value: Date): number {
  return new Date(
    value.getFullYear(),
    value.getMonth(),
    value.getDate(),
  ).getTime();
}

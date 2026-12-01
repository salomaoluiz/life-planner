import { NotificationDeviceEntity } from "@domain/entities/notification/NotificationEntity";

import { relativeDay, toDeviceStatus } from "./DeviceStatusUIModel";

const labels = { today: "Hoje", yesterday: "Ontem" };
const now = new Date(2026, 10, 30, 15, 0);
function at(day: number, hour: number, minute: number) {
  return new Date(2026, 10, day, hour, minute).toISOString();
}
function device(
  overrides: Partial<NotificationDeviceEntity> = {},
): NotificationDeviceEntity {
  return {
    enabled: true,
    hasDeliveries: true,
    id: "d-1",
    lastDeliveredAt: null,
    lastSeenAt: "",
    name: "Safari no iPhone",
    platform: "WEB",
    provider: "WEB_PUSH",
    unconfirmedSince: null,
    ...overrides,
  };
}
function status(overrides: Partial<NotificationDeviceEntity>) {
  return toDeviceStatus(device(overrides), now, "pt-BR", labels);
}

describe("relativeDay", () => {
  it("SHOULD say hoje, ontem or the date", () => {
    expect(relativeDay(at(30, 8, 2), now, "pt-BR", labels)).toBe("hoje");
    expect(relativeDay(at(29, 8, 2), now, "pt-BR", labels)).toBe("ontem");
    expect(relativeDay(at(25, 8, 2), now, "pt-BR", labels)).toBe("25/11");
  });
});

describe("toDeviceStatus", () => {
  it("SHOULD have no status for a native device", () => {
    expect(
      status({ hasDeliveries: undefined, provider: "EXPO" }),
    ).toBeUndefined();
  });

  it("SHOULD be confirmed with the day and the time of the last confirmation", () => {
    expect(status({ lastDeliveredAt: at(30, 8, 2) })).toEqual({
      day: "hoje",
      kind: "confirmed",
      time: "08:02",
    });
  });

  it("SHOULD be unconfirmed, ahead of an older confirmation", () => {
    expect(
      status({
        lastDeliveredAt: at(25, 8, 0),
        unconfirmedSince: at(29, 8, 0),
      }),
    ).toEqual({ day: "ontem", kind: "unconfirmed", time: "08:00" });
  });

  it("SHOULD say no notice was sent WHEN the device has no deliveries", () => {
    expect(status({ hasDeliveries: false })).toEqual({ kind: "none" });
  });

  it("SHOULD show nothing yet WHEN notices are still inside their resend window", () => {
    expect(status({ hasDeliveries: true })).toBeUndefined();
  });
});

import { render, screen } from "@tests";

import { NotificationDeviceEntity } from "@domain/entities/notification/NotificationEntity";
import useIsWideLayout from "@presentation/hooks/useIsWideLayout";

import DeviceDeliveryStatus from "./";

jest.mock("@presentation/hooks/useIsWideLayout");

const now = new Date();
function device(
  overrides: Partial<NotificationDeviceEntity> = {},
): NotificationDeviceEntity {
  return {
    enabled: true,
    hasDeliveries: true,
    id: "d-1",
    lastDeliveredAt: null,
    lastSeenAt: "",
    name: "Safari",
    platform: "WEB",
    provider: "WEB_PUSH",
    unconfirmedSince: null,
    ...overrides,
  };
}
function setup(item: NotificationDeviceEntity, wide = true) {
  jest.mocked(useIsWideLayout).mockReturnValue(wide);

  return render(<DeviceDeliveryStatus device={item} />);
}

it("SHOULD show nothing for a native device AND for notices still in their resend window", () => {
  setup(device({ hasDeliveries: undefined, provider: "EXPO" }));
  expect(screen.queryByTestId("notifications.devices.d-1.status")).toBeNull();

  setup(device());
  expect(screen.queryByTestId("notifications.devices.d-1.status")).toBeNull();
});

it("SHOULD say the last confirmed notice on web/tablet AND the short copy on mobile", () => {
  setup(device({ lastDeliveredAt: now.toISOString() }));
  expect(
    screen.getByText(/notifications.devices.confirmed\b/),
  ).toBeOnTheScreen();
  expect(screen.queryByText(/confirmedShort/)).toBeNull();

  setup(device({ id: "d-2", lastDeliveredAt: now.toISOString() }), false);
  expect(screen.getByText(/confirmedShort/)).toBeOnTheScreen();
});

it("SHOULD warn WHEN notices are unconfirmed AND tell the user to open the app on that device", () => {
  setup(device({ unconfirmedSince: now.toISOString() }));

  expect(
    screen.getByText(/notifications.devices.unconfirmed\b/),
  ).toBeOnTheScreen();
  expect(
    screen.getByText("notifications.devices.unconfirmedHint"),
  ).toBeOnTheScreen();

  setup(device({ id: "d-2", unconfirmedSince: now.toISOString() }), false);
  expect(screen.getByText(/unconfirmedShort/)).toBeOnTheScreen();
});

it("SHOULD say no notice was sent yet", () => {
  setup(device({ hasDeliveries: false }));

  expect(
    screen.getByText("notifications.devices.noDeliveries"),
  ).toBeOnTheScreen();
});

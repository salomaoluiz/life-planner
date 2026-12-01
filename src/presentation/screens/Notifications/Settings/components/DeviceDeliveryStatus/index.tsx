import { View } from "react-native";

import { ColorDot, Text } from "@components";
import { NotificationDeviceEntity } from "@domain/entities/notification/NotificationEntity";
import useIsWideLayout from "@presentation/hooks/useIsWideLayout";
import { useTranslation, useTranslationLocale } from "@presentation/i18n";
import { useTheme } from "@presentation/theme";
import { toDeviceStatus } from "@screens/Notifications/models/DeviceStatusUIModel";
import { notificationSettingsTestIds } from "@screens/Notifications/testIds";

import useStyles from "./styles";

const DOT = 8;
const COPY = {
  confirmed: {
    compact: "notifications.devices.confirmedShort",
    wide: "notifications.devices.confirmed",
  },
  unconfirmed: {
    compact: "notifications.devices.unconfirmedShort",
    wide: "notifications.devices.unconfirmed",
  },
} as const;

// Spec 131 FR 15: what the confirmations say about one Web Push device. The two states differ in shape (circle vs
// square) and colour, never colour alone.
function DeviceDeliveryStatus({
  device,
}: {
  device: NotificationDeviceEntity;
}) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const { getLocale } = useTranslationLocale();
  const { theme } = useTheme();
  const isWide = useIsWideLayout();
  const status = toDeviceStatus(device, new Date(), getLocale().languageTag, {
    today: t("common.date.today"),
    yesterday: t("common.date.yesterday"),
  });

  if (!status) {
    return null;
  }

  const testID = `${notificationSettingsTestIds.deviceStatus}.${device.id}.status`;

  if (status.kind === "none") {
    return (
      <Text.Caption
        testID={testID}
        tone="secondary"
        value={t("notifications.devices.noDeliveries")}
      />
    );
  }

  const confirmed = status.kind === "confirmed";
  const copy = COPY[status.kind][isWide ? "wide" : "compact"];

  return (
    <View style={styles.root} testID={testID}>
      <View style={styles.line}>
        <ColorDot
          color={confirmed ? theme.colors.income : theme.colors.warning}
          shape={confirmed ? "circle" : "square"}
          size={DOT}
        />
        <Text.Caption
          tone={confirmed ? "income" : "warning"}
          value={t(copy, { day: status.day, time: status.time })}
        />
      </View>
      {confirmed ? null : (
        <Text.Caption
          tone="secondary"
          value={t("notifications.devices.unconfirmedHint")}
        />
      )}
    </View>
  );
}

export default DeviceDeliveryStatus;

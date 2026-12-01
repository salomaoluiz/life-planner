import { router } from "expo-router";
import { useState } from "react";

import { notificationKeys } from "@application/queryKeys/notificationKeys";
import { useCases } from "@application/useCases";
import { NotificationPageEntity } from "@domain/entities/notification/NotificationEntity";
import { useQuery } from "@infrastructure/fetcher";
import { asyncStorage } from "@infrastructure/storage";
import { useTranslation, useTranslationLocale } from "@presentation/i18n";
import { toTodaySummary } from "@screens/Notifications/models/TodaySummaryUIModel";

export const DISMISS_KEY = "notification_today_summary_dismissed";

// The device's local calendar date (`YYYY-MM-DD`): the same day the notice was made for.
export function localDay(now = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${now.getFullYear()}-${month}-${day}`;
}

// Spec 131 FR 14: today's SUMMARY notice stays on the Home until it is read anywhere. "Ver resumo" opens it in the
// center (which marks it read, as a tapped push does); the X hides it on this device until the next local day (the
// notice id of today is what is stored, so tomorrow's summary shows again).
function useTodaySummaryViewModel() {
  const { t } = useTranslation();
  const { getLocale } = useTranslationLocale();
  const [dismissedId, setDismissedId] = useState<null | string>(() =>
    asyncStorage.getString(DISMISS_KEY),
  );
  const unread = useQuery<NotificationPageEntity>({
    cacheKey: notificationKeys.todaySummary(),
    // The Home must never break because of the notices: a failing API shows no card.
    fetch: async () => {
      try {
        return await useCases.getNotificationsUseCase.execute({ unread: true });
      } catch {
        return { items: [], nextCursor: null };
      }
    },
  });
  const summary = toTodaySummary(
    unread.data?.items ?? [],
    localDay(),
    getLocale().languageTag,
    { dueToday: t("notifications.group.dueToday").toLocaleLowerCase() },
    dismissedId,
  );

  return {
    onDismiss: () => {
      if (summary) {
        asyncStorage.setString(DISMISS_KEY, summary.id);
        setDismissedId(summary.id);
      }
    },
    onOpen: () => {
      if (summary) {
        router.push({
          params: { notice: summary.id },
          pathname: "/notifications",
        } as never);
      }
    },
    summary,
  };
}

export default useTodaySummaryViewModel;

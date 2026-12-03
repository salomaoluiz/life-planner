import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import { investmentKeys } from "@application/queryKeys/investmentKeys";
import { notificationKeys } from "@application/queryKeys/notificationKeys";
import { useCases } from "@application/useCases";
import { InvestmentReviews } from "@domain/entities/investment/ReviewEntities";
import {
  NotificationPreferencesEntity,
  NotificationPreferencesPatch,
} from "@domain/entities/notification/NotificationEntity";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import invalidateInvestments from "@screens/Investment/hooks/invalidateInvestments";
import {
  averageInterval,
  isPreset,
  localToday,
  windowDays,
} from "@screens/Investment/Reviews/models/reviewsModel";
import getInvestmentErrorMessage from "@screens/Investment/utils/investmentErrorMessage";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

export type ReviewSettingsModalVM = ReturnType<
  typeof useReviewSettingsModalViewModel
>;

export default useReviewSettingsModalViewModel;

// Spec 141 FR 1-4 and the "Review settings" artboards: switch, window (3 / 6 / 12 months or 1-24), the reminder
// switch (the 124 preference, saved through its own endpoint) and a preview of the agenda.
function useReviewSettingsModalViewModel() {
  const { closeModal } = useModalNavigation();
  const params = useLocalSearchParams<{ ownerId: string }>();
  const owners = useOwners().data;
  const [enabled, setEnabled] = useState<boolean>();
  const [months, setMonths] = useState<number>();
  const [otherText, setOtherText] = useState<string>();
  const [reminder, setReminder] = useState<boolean>();

  const reviews = useQuery<InvestmentReviews>({
    cacheKey: investmentKeys.reviews(params.ownerId),
    fetch: async () =>
      useCases.getInvestmentReviewsUseCase.execute({
        ownerId: params.ownerId,
      }),
  });
  const preferences = useQuery<NotificationPreferencesEntity>({
    cacheKey: notificationKeys.preferencesQuiet(),
    fetch: async () => useCases.getNotificationPreferencesUseCase.execute(),
  });
  const save = useMutation({
    cacheKey: [useCases.setInvestmentReviewSettingsUseCase.uniqueName],
    fetch: useCases.setInvestmentReviewSettingsUseCase.execute,
  });
  const savePreference = useMutation<
    NotificationPreferencesPatch,
    NotificationPreferencesEntity
  >({
    cacheKey: [useCases.updateNotificationPreferencesUseCase.uniqueName],
    fetch: useCases.updateNotificationPreferencesUseCase.execute,
  });

  const data = reviews.data;
  // The modal opens to turn the reviews on (or to adjust them): the switch starts on.
  const currentEnabled = enabled ?? true;
  const currentMonths = months ?? data?.settings.windowMonths ?? 6;
  const currentReminder =
    reminder ?? preferences.data?.types.INVESTMENT_REVIEW_DUE ?? true;
  const typedOther =
    otherText ?? (isPreset(currentMonths) ? "" : String(currentMonths));
  const otherInvalid =
    typedOther !== "" &&
    (!Number.isInteger(Number(typedOther)) ||
      Number(typedOther) < 1 ||
      Number(typedOther) > 24);
  const today = localToday();
  const assets = data?.counts.total ?? 0;
  const days = windowDays(today, currentMonths);

  useEffect(() => {
    if (save.status === "success") {
      void invalidateInvestments();
      closeModal();
    }
  }, [save.status]);

  function onSave() {
    if (otherInvalid) {
      return;
    }
    if (
      reminder !== undefined &&
      reminder !== preferences.data?.types.INVESTMENT_REVIEW_DUE
    ) {
      savePreference.mutate({ types: { INVESTMENT_REVIEW_DUE: reminder } });
    }

    save.mutate({
      enabled: currentEnabled,
      ownerId: params.ownerId,
      windowMonths: currentMonths,
    });
  }

  return {
    assets,
    averageDays: averageInterval(assets, days),
    enabled: currentEnabled,
    failure: getInvestmentErrorMessage(save.error),
    isLoading: reviews.isFetching && !data,
    isNotFound: !!reviews.error && !data,
    isSaving: save.isFetching,
    months: currentMonths,
    onClose: closeModal,
    onEnabledChange: setEnabled,
    onMonthsChange(value: number) {
      setMonths(value);
      setOtherText("");
    },
    onOtherChange(text: string) {
      setOtherText(text);

      const value = Number(text);

      if (Number.isInteger(value) && value >= 1 && value <= 24) {
        setMonths(value);
      }
    },
    onReminderChange: setReminder,
    onSave,
    otherInvalid,
    otherText: typedOther,
    owner: owners?.find((item) => item.id === params.ownerId),
    perMonth: Math.round((assets / Math.max(1, currentMonths)) * 10) / 10,
    reminder: currentReminder,
  };
}

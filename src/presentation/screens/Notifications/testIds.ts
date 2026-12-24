const notificationsTestIds = {
  allOff: "notifications.all-off",
  bell: "notifications.bell",
  bellBadge: "notifications.bell-badge",
  day: "notifications.day",
  empty: "notifications.empty",
  error: "notifications.error",
  filter: "notifications.filter",
  loading: "notifications.loading",
  loadMore: "notifications.load-more",
  markAll: "notifications.mark-all",
  notice: "notifications.notice",
  // Spec 180: the action button of a routine card (`notifications.notice-<id>.action`).
  noticeAction: (id: string) => `notifications.notice-${id}.action`,
  permissionCard: "notifications.permission-card",
  permissionEnable: "notifications.permission-enable",
  permissionLater: "notifications.permission-later",
  screen: "notifications.screen",
  settingsButton: "notifications.settings-button",
};

// Spec 131: the "Resumo de hoje" card of the Home.
export const todaySummaryTestIds = {
  card: "home.todaySummary.card",
  dismiss: "home.todaySummary.dismiss",
  open: "home.todaySummary.open",
};

export const notificationSettingsTestIds = {
  delivery: "notifications.settings.delivery",
  device: "notifications.settings.device",
  deviceRemove: "notifications.settings.device-remove",
  deviceStatus: "notifications.devices",
  deviceSwitch: "notifications.settings.device-switch",
  enableHere: "notifications.settings.enable-here",
  family: "notifications.settings.family",
  leadDays: "notifications.settings.lead-days",
  preview: "notifications.settings.preview",
  previewEmpty: "notifications.settings.preview-empty",
  previewRow: (index: number) => `notifications.settings.preview-row-${index}`,
  quietEnd: "notifications.settings.quiet-end",
  quietHint: "notifications.settings.quiet-hint",
  quietStart: "notifications.settings.quiet-start",
  routineNew: (type: string) => `notifications.settings.routine-new-${type}`,
  routines: "notifications.settings.routines",
  screen: "notifications.settings.screen",
  summaryTime: "notifications.settings.summary-time",
  test: "notifications.settings.test",
  travel: "notifications.settings.travel",
  typeSwitch: "notifications.settings.type-switch",
};

export default notificationsTestIds;

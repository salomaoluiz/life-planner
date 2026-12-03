const notifications = {
  allOff: "All notices are turned off",
  allOffAction: "Open settings",
  bell: {
    label_one: "Notices, {{count}} unread",
    label_other: "Notices, {{count}} unread",
    none: "Notices",
  },
  delivery: {
    legendConfirmed: "Confirmed: the notice appeared on this device",
    legendUnconfirmed:
      "Unconfirmed: it may not have arrived, or the device could not report it",
    rule1:
      "When a notice arrives, the device confirms it. Without a confirmation, the same notice is sent again after 30 minutes, 2 hours and 4 hours, replacing the earlier one, never during quiet hours.",
    rule2:
      "Resends stop when any of your devices confirms, when you read the notice or when you open the app.",
    title: "How delivery works",
  },
  devices: {
    confirmed: "Last notice confirmed: {{day}}, {{time}}",
    confirmedShort: "Confirmed {{day}}, {{time}}",
    noDeliveries: "No notice sent yet",
    unconfirmed: "Notices unconfirmed since {{day}}, {{time}}",
    unconfirmedHint: "Open Life Planner on this device to check.",
    unconfirmedShort: "Unconfirmed since {{day}}",
  },
  empty: "No notices in the last 30 days",
  error: "Could not load the notices.",
  filter: {
    all: "All",
    finance: "Finances",
    stock: "Stock",
    unread: "Unread · {{count}}",
  },
  footer: "Showing the last 30 days",
  group: {
    dueToday: "Due today",
    overdue: "Expired and overdue",
    upcoming: "In the next days",
  },
  itemCount_one: "{{count}} item",
  itemCount_other: "{{count}} items",
  loadMore: "Load more",
  markAllRead: "Mark all as read",
  marketData: {
    BRAPI_EXHAUSTED: "brapi quota used up",
    BRAPI_RESERVED: "brapi at {{percent}}% of its quota",
    CLOSE_MISSING: "Closing quotes not updated ({{count}} assets)",
  },
  openSettings: "Notice preferences",
  permission: {
    blocked: "Notifications are blocked. Open device settings",
    blockedWeb:
      "Notifications are blocked. Allow them in the browser settings for this site.",
    body: "You have {{count}} things to keep an eye on. One summary a day at {{time}}, and only urgent ones outside it.",
    enable: "Turn on",
    iosWeb: "On iPhone, add Life Planner to the Home Screen to get push",
    later: "Not now",
    title: "Get expiry and bill notices",
  },
  settings: {
    daysBefore_one: "{{count}} day before",
    daysBefore_other: "{{count}} days before",
    devices: "Devices",
    devicesHint:
      "Devices that are on get the push. Unused for 60 days, they leave on their own.",
    deviceUnused: "Last used {{date}}",
    enableHere: "Turn on for this device",
    error: "Could not save. Try again.",
    families: "Families",
    familiesHint:
      "Notices about what belongs to a family. Your own items and bills always notify.",
    itemWindow: "Uses each item's warning",
    leadDays: "Days before",
    platform: {
      ANDROID: "Android",
      IOS: "iPhone/iPad",
      WEB: "Web",
    },
    quiet: "Quiet hours",
    quietFrom: "Quiet from",
    quietTo: "Until",
    remove: "Remove",
    summaryInQuiet: "Choose a time outside quiet hours",
    summaryTime: "Daily summary at",
    test: "Send test notice",
    testSent: "Test notice sent.",
    thisDevice: "this one",
    timeZone: "Time zone (this device)",
    title: "Notifications",
    types: "Notice types",
    when: "When to notify",
  },
  summary: {
    title: "Today: {{count}} notices",
    titleUrgent: "Today: {{urgent}} due, {{upcoming}} in the next days",
  },
  title: "Notices",
  type: {
    FINANCE_BILL_DUE: "Bill to pay",
    FINANCE_INVOICE_DUE: "Invoice due",
    INVESTMENT_REVIEW_DUE: "Investment reviews",
    MARKET_DATA_SOURCE: "Market data sources",
    STOCK_EXPIRING: "Expiry coming",
    STOCK_OPENED_EXPIRING: "Opened, close to expiring",
  },
  urgent: {
    bill: "Bill due today: {{name}}",
    invoice: "Invoice due today: {{name}}",
    stock: "Expires today: {{name}}",
  },
};

export default notifications;

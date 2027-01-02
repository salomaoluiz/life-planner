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
    routines: "Routines",
    stock: "Stock",
    travel: "Trips",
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
  reminderBadge: "REMINDER · {{time}}",
  routineNotice: {
    action: {
      overdue: "See overdue",
      summary: "Open summary",
      today: "Open in Today",
    },
    and: "and",
    andMore: "and {{count}} more",
    badge: {
      LATE: "OVERDUE",
      REMINDER: "REMINDER · {{time}}",
      SUMMARY: "SUMMARY",
      TURN: "MISSED TURN",
    },
    body: {
      goalProgress: "{{task}}: {{total}} of {{goal}} {{unit}}",
      habitsLine: "Habits: {{list}}",
      lastChance: "last chance today",
      late: "It was at {{time}}",
      summaryOverdue: "{{count}} overdue",
      summaryToday: "Routines today: {{count}} yours ({{timed}} with a time)",
      turnHint: "If you can't, ask for a swap.",
      turnMissed: "missed {{dates}}",
    },
    mode: {
      ASSIGNEE: "assignee",
      ROTATION: "rotation",
    },
    title: {
      lateMany: "{{count}} tasks overdue",
      lateOne: "{{task}} is overdue",
      nowMany: "{{count}} tasks now",
      turnOther: "{{name}} did not do {{task}} the last {{count}} times",
      turnSelf: "You did not do {{task}} the last {{count}} times",
    },
    whose: {
      ANY_MEMBER: "anyone can do it",
      MINE: "your turn",
      PERSONAL: "",
      SEVERAL: "you and {{name}}",
    },
  },
  routineSwap: {
    accepted: '{{name}} took "{{task}}" {{when}}.',
    changed: '{{name}} changed "{{task}}" {{when}} to {{owner}}.',
    newPass:
      "{{name}} asks you to take a task: {{task}} · {{when}}. Tap to accept or refuse.",
    newSwap: "{{name}} proposes a swap: {{theirs}} for {{yours}}.",
    refused: '{{name}} refused "{{task}}" {{when}}.',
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
    previewKind: {
      LATE: "1 hour overdue, if not marked",
      REMINDER: "On-time reminder",
      REMINDER_GROUP: "On-time reminder, grouped",
      SUMMARY: "Today's tasks, inside the summary",
    },
    quiet: "Quiet hours",
    quietFrom: "Quiet from",
    quietTo: "Until",
    remove: "Remove",
    routineFoot:
      'Turning a type off here applies to every routine. To mute one routine only for you, use the bell "Routine notices" on its detail.',
    routineGroup: "Routines",
    routineHint: {
      ROUTINE_ALERT:
        "One push when a timed task is 1 hour without a mark, and when someone in the family missed their turn 3 times in a row.",
      ROUTINE_COMMENT:
        "Urgent notice when someone mentions you or comments on a task that is yours",
      ROUTINE_DAY:
        'Routine lines in the daily summary: your tasks today and the overdue ones, with "last chance today".',
      ROUTINE_POINTS:
        "Urgent notice when someone asks for a reward, answers your request, or the family reaches its monthly goal",
      ROUTINE_REMINDER:
        "Tasks with an exact time, at that time. For whose turn it is; with several people, each of them; for any member, everyone. Several at the same minute become one push.",
      ROUTINE_REPORT: "Monday and day 1, at the summary time",
      ROUTINE_SWAP:
        "Urgent notice when someone asks you to take or swap a task, answers your request or changes whose turn it is",
    },
    routineNew: "NEW",
    routineQuietHint:
      "A routine reminder inside quiet hours is not sent: the task is already in the morning summary.",
    summaryInQuiet: "Choose a time outside quiet hours",
    summaryTime: "Daily summary at",
    test: "Send test notice",
    testSent: "Test notice sent.",
    thisDevice: "this one",
    timeZone: "Time zone (this device)",
    title: "Notifications",
    todayPreview: "You would receive today",
    todayPreviewEmpty: "No routine notice with the types turned off.",
    travelGroup: "Trips",
    travelHelp:
      "Timed pushes only for bookings. Everything else comes in the daily summary, except two urgent notices during the trip. Open the app when you arrive so reminders follow the local time.",
    travelHint: {
      TRAVEL_BOOKING:
        "Timed push before flights, check-in, car pickup and more",
      TRAVEL_BUDGET: "Urgent notice, once per budget state",
      TRAVEL_CLOSING:
        "Daily summary only: invoice closed or due with estimated expenses",
      TRAVEL_DAY_EXPENSES: "Urgent notice, once a day at 20:00",
      TRAVEL_FX_ALERT:
        "Urgent notice when the rate reaches your alert, once a day",
      TRAVEL_PREPARATION:
        "Daily summary only: checklist, bookings to book or pay",
      TRAVEL_STATUS: "Daily summary only: start and complete suggestions",
    },
    types: "Notice types",
    when: "When to notify",
  },
  summary: {
    financeInbox: "{{count}} items to record",
    title: "Today: {{count}} notices",
    titleUrgent: "Today: {{urgent}} due, {{upcoming}} in the next days",
  },
  title: "Notices",
  travel: {
    bookingLine: "{{event}}{{time}}: {{title}}",
    budgetDay: "{{trip}}: today's spending passed the day amount",
    budgetOver: "{{trip}}: budget exceeded",
    budgetWarning: "{{trip}}: budget at 80%",
    closingClosed:
      "{{card}} invoice closed: check {{count}} expenses of the trip {{trip}}",
    closingDue:
      "{{card}} invoice is due on {{day}}: {{count}} expenses of {{trip}} still estimated",
    dayExpenses: "{{trip}}: no expenses logged today",
    event: {
      CAR_PICKUP: "Car pickup",
      CAR_RETURN: "Car return",
      CHECK_IN: "Check-in",
      CHECK_OUT: "Check-out",
      FLIGHT: "Flight",
    },
    fxAlert: "{{trip}}: {{currency}} at {{rate}}, {{left}} left",
    late: "late",
    leftToPay: "{{booking}}: left to pay",
    preparation: "Preparation: {{items}}",
    statusEnd: "Trip to {{trip}} ended yesterday: Complete",
    statusStart: "Trip to {{trip}} starts today: Start",
    toBook: "{{booking}}: to book",
  },
  type: {
    FINANCE_BILL_DUE: "Bill to pay",
    FINANCE_INBOX: "To record",
    FINANCE_INVOICE_DUE: "Invoice due",
    INVESTMENT_REVIEW_DUE: "Investment reviews",
    MARKET_DATA_SOURCE: "Market data sources",
    ROUTINE_ALERT: "Overdue and missed turns",
    ROUTINE_COMMENT: "Comments",
    ROUTINE_DAY: "Today's tasks",
    ROUTINE_POINTS: "Points and rewards",
    ROUTINE_REMINDER: "On-time reminder",
    ROUTINE_REPORT: "Weekly and monthly report",
    ROUTINE_SWAP: "Swaps",
    STOCK_EXPIRING: "Expiry coming",
    STOCK_OPENED_EXPIRING: "Opened, close to expiring",
    TRAVEL_BOOKING: "Bookings",
    TRAVEL_BUDGET: "Budget",
    TRAVEL_CLOSING: "Invoice check",
    TRAVEL_DAY_EXPENSES: "Daily expenses",
    TRAVEL_FX_ALERT: "Rate alert",
    TRAVEL_PREPARATION: "Preparation",
    TRAVEL_STATUS: "Start and complete trip",
  },
  urgent: {
    bill: "Bill due today: {{name}}",
    invoice: "Invoice due today: {{name}}",
    stock: "Expires today: {{name}}",
  },
};

export default notifications;

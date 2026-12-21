const configurations = {
  configs: {
    language: {
      title: "Language",
    },
    theme: {
      dark: "Dark",
      light: "Light",
      system: "System",
      title: "Theme",
    },
  },
  deleteAccount: {
    button: "Delete account",
    cancel: "Cancel",
    close: "Close",
    confirmMessage:
      "Your profile, accounts, categories, transactions and stock items will be permanently deleted. This cannot be undone.",
    confirmOwnedFamilies:
      "The families you own will also be deleted for all their members, with their shared records: {{families}}.",
    confirmTitle: "Delete your account?",
    continue: "Continue",
    emailLabel: "Email",
    emailMessage:
      "This is permanent and cannot be undone. Type {{email}} to confirm.",
    emailMismatch: "The email does not match your account",
    emailTitle: "Confirm with your email",
    genericError: "We could not delete your account. Try again.",
    submit: "Delete my account",
  },
  integrations: {
    back: "Settings",
    cancel: "Cancel",
    close: "Close",
    copied: "Copied",
    copy: "Copy",
    copyToken: "Copy token",
    count_one: "{{count}} token",
    count_other: "{{count}} tokens",
    create: "Create token",
    created: "Copy your token now. You will not see it again.",
    createdTitle: "Token created",
    defaultDestination:
      "Default account or card (when the name does not match)",
    defaultDestinationNone: "None",
    empty: {
      description:
        "Create a token so iPhone Shortcuts can send each Wallet payment to To record.",
      title: "No tokens yet",
    },
    errors: {
      generic: "We couldn't complete this action. Try again.",
      name: "Enter a name (up to 60 characters).",
      owner: "Choose an owner.",
      ownerArchived:
        "This family is archived. Reactivate it to create a token.",
      tokenLimit:
        "You already have 10 active tokens. Revoke one to create another.",
    },
    expiresUntil: "{{label}} (until {{date}})",
    expiry: "Expiry",
    expiryOption: {
      DAYS_90: "90 days",
      NEVER: "Never",
      YEAR_1: "1 year",
    },
    explanation:
      "Tokens for automations (like iPhone Shortcuts). Each token unlocks a single resource and cannot access the rest of the app.",
    footnote:
      "The automation only reaches the app while the VPN is on. Up to 10 active tokens.",
    help: {
      authHeader: "Authorization: Bearer <token>",
      body: '{ "description": "Merchant",\n  "amount": "Amount", "source": "Card or Pass",\n  "date": "Current date", "kind": "EXPENSE" }',
      field: {
        amount: "amount = Amount",
        date: "date = Current date",
        description: "description = Merchant",
        kind: 'Use "kind": "INCOME" to create incomes.',
        source: "source = Card or Pass",
      },
      method: "POST",
      sampleUrl: "https://<your API host>/api/v1/finance/inbox",
      scopeNote: "The token does not access any other part of the app.",
      step1: "Automation › Wallet › When I tap any card.",
      step2: "Get contents of URL, method POST, JSON body.",
      step3: 'Show notification with the "message" of the response.',
      step4:
        'Turn on "continue if it fails": the API only answers with the VPN on.',
      title: "How to use it",
      url: "URL",
    },
    itemsGoTo: "Items go to",
    lastUse: "Last use",
    loadError: "We couldn't load the tokens. Try again.",
    name: "Name",
    noAccessReason:
      "You left this family: the token can no longer create items.",
    noAccessReasonMissing: "This family is no longer available to you.",
    owner: "Owner",
    ownerUnavailable: "Unavailable",
    revoke: "Revoke",
    revokeConfirmAction: "Revoke",
    revokeConfirmMessage:
      "Automations using this token stop working immediately.",
    revokeConfirmTitle: "Revoke token?",
    revoked: "Token revoked",
    scope: {
      FINANCE_INBOX_CREATE: "Create items To record",
    },
    scopeLabel: "Allows",
    state: {
      ACTIVE: "Active",
      EXPIRED: "Expired",
      NO_ACCESS: "No access",
      REVOKED: "Revoked",
    },
    stateLabel: "State",
    subtitle:
      "Tokens that unlock a single resource for automations. The token appears only once.",
    title: "Integrations",
    vpnNote: "The automation only reaches the app while the VPN is on.",
  },
  logout: "Logout",
  routeTitle: "Settings",
  title: "Configurations",
};

export default configurations;

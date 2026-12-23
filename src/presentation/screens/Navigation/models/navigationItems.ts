import { TranslationKeys } from "@presentation/i18n/types";
import { FINANCIAL_SECTIONS } from "@screens/Financial/Layout/models/financialSections";
import { INVESTMENT_SECTIONS } from "@screens/Investment/Layout/models/investmentSections";
import { ROUTINE_SECTIONS } from "@screens/Routine/Layout/models/routineSections";
import { STOCK_SECTIONS } from "@screens/Stock/Layout/models/stockSections";
import { TRAVEL_SECTIONS } from "@screens/Travel/Layout/models/travelSections";

export interface NavigationChild {
  icon: string;
  labelKey: TranslationKeys;
  path: string;
  // Spec 176: a section that needs the user to belong to a family (the rail hides it otherwise).
  requiresFamily?: boolean;
  section: string;
  testID: string;
}

export interface NavigationItem {
  children?: NavigationChild[];
  icon: string;
  labelKey: TranslationKeys;
  routeName: TabRouteName;
  testID: string;
}

export type TabRouteName =
  | "family/index"
  | "financial"
  | "index/index"
  | "investments"
  | "routines"
  | "stock"
  | "travel";

export const SETTINGS_PATH = "/settings";

// Order matters: the bottom bar puts the quick-add button between the 2nd and 3rd item.
export const NAVIGATION_ITEMS: NavigationItem[] = [
  {
    icon: "home-outline",
    labelKey: "navigation.tabs.home",
    routeName: "index/index",
    testID: "tab-home",
  },
  {
    children: FINANCIAL_SECTIONS.map((item) => ({ ...item })),
    icon: "wallet-outline",
    labelKey: "navigation.tabs.finances",
    routeName: "financial",
    testID: "tab-finances",
  },
  {
    children: INVESTMENT_SECTIONS.map((item) => ({ ...item })),
    icon: "chart-line",
    labelKey: "navigation.tabs.investments",
    routeName: "investments",
    testID: "tab-investments",
  },
  {
    children: STOCK_SECTIONS.map((item) => ({ ...item })),
    icon: "package-variant-closed",
    labelKey: "navigation.tabs.stock",
    routeName: "stock",
    testID: "tab-stock",
  },
  {
    children: TRAVEL_SECTIONS.map((item) => ({ ...item })),
    icon: "airplane",
    labelKey: "navigation.tabs.travel",
    routeName: "travel",
    testID: "tab-travel",
  },
  {
    children: ROUTINE_SECTIONS.map((item) => ({ ...item })),
    icon: "repeat",
    labelKey: "navigation.tabs.routines",
    routeName: "routines",
    testID: "tab-routines",
  },
  {
    icon: "account-group-outline",
    labelKey: "navigation.tabs.family",
    routeName: "family/index",
    testID: "tab-family",
  },
];

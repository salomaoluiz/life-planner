import { NAVIGATION_ITEMS, SETTINGS_PATH } from "./navigationItems";

it("SHOULD list the 7 destinations in the spec order with their icons", () => {
  expect(
    NAVIGATION_ITEMS.map(({ icon, routeName }) => [routeName, icon]),
  ).toEqual([
    ["index/index", "home-outline"],
    ["financial", "wallet-outline"],
    ["investments", "chart-line"],
    ["stock", "package-variant-closed"],
    ["travel", "airplane"],
    ["routines", "repeat"],
    ["family/index", "account-group-outline"],
  ]);
});

it("SHOULD use the navigation.tabs translation keys AND unique testIDs", () => {
  expect(NAVIGATION_ITEMS.map((item) => item.labelKey)).toEqual([
    "navigation.tabs.home",
    "navigation.tabs.finances",
    "navigation.tabs.investments",
    "navigation.tabs.stock",
    "navigation.tabs.travel",
    "navigation.tabs.routines",
    "navigation.tabs.family",
  ]);
  expect(new Set(NAVIGATION_ITEMS.map((item) => item.testID)).size).toBe(7);
});

it("SHOULD expose the path the settings entry navigates to", () => {
  expect(SETTINGS_PATH).toBe("/settings");
});

it("SHOULD give the Finances, Investments, Stock Trips AND Routines items their section children (specs 110, 118, 123, 143 and 173)", () => {
  const withChildren = NAVIGATION_ITEMS.filter((item) => item.children);

  expect(withChildren.map((item) => item.routeName)).toEqual([
    "financial",
    "investments",
    "stock",
    "travel",
    "routines",
  ]);
  expect(withChildren[2].children?.map((child) => child.testID)).toEqual([
    "navigation-rail-stock-items",
    "navigation-rail-stock-lists",
    "navigation-rail-stock-waste",
    "navigation-rail-stock-catalog",
  ]);
  expect(withChildren[3].children?.map((child) => child.testID)).toEqual([
    "navigation-rail-travel-trips",
    "navigation-rail-travel-compare",
    "navigation-rail-travel-visited-places",
    "navigation-rail-travel-place-categories",
    "navigation-rail-travel-checklist-templates",
    "navigation-rail-travel-packing-templates",
  ]);
  expect(withChildren[4].children?.map((child) => child.testID)).toEqual([
    "navigation-rail-routines-today",
    "navigation-rail-routines-week",
    "navigation-rail-routines-routines",
    "navigation-rail-routines-maintenance",
    "navigation-rail-routines-balance",
    "navigation-rail-routines-summary",
    "navigation-rail-routines-points",
  ]);
  expect(withChildren[1].children?.map((child) => child.testID)).toEqual([
    "navigation-rail-investment-overview",
    "navigation-rail-investment-assets",
    "navigation-rail-investment-allocation",
    "navigation-rail-investment-reviews",
    "navigation-rail-investment-matrix",
    "navigation-rail-investment-history",
    "navigation-rail-investment-settings",
    "navigation-rail-investment-dataSources",
  ]);
  expect(withChildren[0].children?.map((child) => child.testID)).toEqual([
    "navigation-rail-financial-overview",
    "navigation-rail-financial-transactions",
    "navigation-rail-financial-inbox",
    "navigation-rail-financial-financing",
    "navigation-rail-financial-goals",
    "navigation-rail-financial-categories",
    "navigation-rail-financial-history",
    "navigation-rail-financial-tags",
    "navigation-rail-financial-accounts",
    "navigation-rail-financial-cards",
  ]);
});

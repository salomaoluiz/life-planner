import {
  getInvestmentSection,
  getInvestmentSectionPath,
  INVESTMENT_SECTIONS,
} from "./investmentSections";

it.each([
  ["/investments/overview", "overview"],
  ["/investments/overview/", "overview"],
  ["/investments", "assets"],
  ["/investments/", "assets"],
  ["/investments/asset/asset-1", "assets"],
  ["/investments/suggestions", "assets"],
  ["/investments/history", "history"],
  ["/investments/history/", "history"],
  ["/investments/settings", "settings"],
  ["/investments/settings/", "settings"],
  ["/investments/data-sources", "dataSources"],
  ["/investments/data-sources/", "dataSources"],
  ["/", "overview"],
  ["/financial/overview", "overview"],
])("SHOULD map %s to the %s section", (pathname, expected) => {
  expect(getInvestmentSection(pathname)).toBe(expected);
});

it("SHOULD give each section its route path", () => {
  expect(getInvestmentSectionPath("overview")).toBe("/investments/overview");
  expect(getInvestmentSectionPath("assets")).toBe("/investments");
  expect(getInvestmentSectionPath("history")).toBe("/investments/history");
  expect(getInvestmentSectionPath("settings")).toBe("/investments/settings");
  expect(getInvestmentSectionPath("dataSources")).toBe(
    "/investments/data-sources",
  );
});

it("SHOULD list Overview, Assets, History, Settings, then Data sources, with icons AND rail testIDs", () => {
  expect(INVESTMENT_SECTIONS.map((item) => item.section)).toEqual([
    "overview",
    "assets",
    "history",
    "settings",
    "dataSources",
  ]);
  expect(INVESTMENT_SECTIONS.map((item) => item.icon)).toEqual([
    "chart-box-outline",
    "format-list-bulleted",
    "history",
    "cog-outline",
    "database-sync-outline",
  ]);
  INVESTMENT_SECTIONS.forEach((item) => {
    expect(item.testID).toBe(`navigation-rail-investment-${item.section}`);
    expect(getInvestmentSectionPath(item.section)).toBe(item.path);
  });
});

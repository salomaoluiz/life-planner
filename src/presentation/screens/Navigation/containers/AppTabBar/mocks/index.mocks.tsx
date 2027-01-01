import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { router, usePathname } from "expo-router";

import { render } from "@tests";

import useFinancialInboxCount from "@screens/Financial/hooks/useFinancialInboxCount";
import useRoutineBadges from "@screens/Routine/hooks/useRoutineBadges";
import useVisibleRoutineSections from "@screens/Routine/hooks/useVisibleRoutineSections";
import { ROUTINE_SECTIONS } from "@screens/Routine/Layout/models/routineSections";

import AppTabBar from "../";

jest.mock("expo-router", () => ({
  router: { navigate: jest.fn(), push: jest.fn(), replace: jest.fn() },
  usePathname: jest.fn(() => "/financial/transaction"),
}));
jest.mock("@screens/Financial/hooks/useFinancialInboxCount");
jest.mock("@screens/Routine/hooks/useVisibleRoutineSections");
jest.mock("@screens/Routine/hooks/useRoutineBadges", () => ({
  __esModule: true,
  default: jest.fn(() => ({ overdue: 0, today: 0 })),
}));
jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: jest.fn(() => ({ bottom: 0, left: 0, right: 0, top: 0 })),
}));

// region mocks
const emit = jest.fn(() => ({ defaultPrevented: false }));
const dispatch = jest.fn();

function buildProps(activeIndex = 0): BottomTabBarProps {
  const routes = [
    { key: "index-key", name: "index/index" },
    { key: "financial-key", name: "financial" },
    { key: "stock-key", name: "stock" },
    { key: "family-key", name: "family/index" },
    { key: "settings-key", name: "settings" },
    { key: "investments-key", name: "investments" },
    { key: "routines-key", name: "routines" },
  ];

  return {
    insets: { bottom: 0, left: 0, right: 0, top: 0 },
    navigation: { dispatch, emit },
    state: { index: activeIndex, key: "tabs-key", routes },
  } as unknown as BottomTabBarProps;
}
// endregion mocks

function setBreakpoint(value: "compact" | "expanded" | "medium") {
  jest.requireMock("@presentation/theme").useBreakpoint.mockReturnValue(value);
}

function setInboxCount(count: number) {
  jest.mocked(useFinancialInboxCount).mockReturnValue(count);
}

beforeEach(() => {
  jest.clearAllMocks();
  emit.mockReturnValue({ defaultPrevented: false });
  setBreakpoint("compact");
  setInboxCount(0);
  jest.mocked(useVisibleRoutineSections).mockReturnValue(ROUTINE_SECTIONS);
  jest
    .mocked(useRoutineBadges)
    .mockReturnValue({ maintenance: 0, overdue: 0, points: 0, today: 0 });
});

function setup(activeIndex = 0, pathname = "/financial/transaction") {
  jest.mocked(usePathname).mockReturnValue(pathname);
  render(<AppTabBar {...buildProps(activeIndex)} />);
}

const spies = {
  dispatch,
  emit,
  navigate: jest.mocked(router.navigate),
  push: jest.mocked(router.push),
  replace: jest.mocked(router.replace),
};

export {
  setBreakpoint,
  setInboxCount,
  setup,
  spies,
  useRoutineBadges,
  useVisibleRoutineSections,
};

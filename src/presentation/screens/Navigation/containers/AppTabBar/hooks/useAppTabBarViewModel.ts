import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { CommonActions } from "@react-navigation/native";
import { router, usePathname } from "expo-router";

import { NavigationRailItem } from "@components";
import { useTranslation } from "@presentation/i18n";
import { useBreakpoint } from "@presentation/theme";
import useFinancialInboxCount from "@screens/Financial/hooks/useFinancialInboxCount";
import {
  getFinancialSection,
  getFinancialSectionPath,
} from "@screens/Financial/Layout/models/financialSections";
import {
  getInvestmentSection,
  getInvestmentSectionPath,
} from "@screens/Investment/Layout/models/investmentSections";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import { screenPath } from "@screens/Navigation/models/modalPath";
import {
  NAVIGATION_ITEMS,
  SETTINGS_PATH,
} from "@screens/Navigation/models/navigationItems";
import useRoutineBadges from "@screens/Routine/hooks/useRoutineBadges";
import useVisibleRoutineSections from "@screens/Routine/hooks/useVisibleRoutineSections";
import {
  getRoutineSection,
  getRoutineSectionPath,
} from "@screens/Routine/Layout/models/routineSections";
import routineTestIds from "@screens/Routine/testIds";
import {
  getStockSection,
  getStockSectionPath,
} from "@screens/Stock/Layout/models/stockSections";
import {
  getTravelSection,
  getTravelSectionPath,
} from "@screens/Travel/Layout/models/travelSections";

const FINANCES_ROUTE = "financial";
const FINANCES_PATH = "/financial/transaction";
const INVESTMENTS_ROUTE = "investments";
// Spec 110 FR 1: Investments opens its Overview, like Finances opens Transactions.
const INVESTMENTS_PATH = "/investments/overview";

const STOCK_ROUTE = "stock";
// Spec 118 FR 25: Stock opens its Items section.
const STOCK_PATH = "/stock";

const TRAVEL_ROUTE = "travel";
// Spec 143 FR 25: Trips opens My trips.
const TRAVEL_PATH = "/travel";

const ROUTINES_ROUTE = "routines";
// Spec 174 FR 30: Routines opens Today.
const ROUTINES_PATH = "/routines/today";

const SECTIONED_LANDINGS: Record<string, string> = {
  [FINANCES_ROUTE]: FINANCES_PATH,
  [INVESTMENTS_ROUTE]: INVESTMENTS_PATH,
  [ROUTINES_ROUTE]: ROUTINES_PATH,
  [STOCK_ROUTE]: STOCK_PATH,
  [TRAVEL_ROUTE]: TRAVEL_PATH,
};

function activeChildPathOf(routeName: string, pathname: string) {
  if (routeName === FINANCES_ROUTE) {
    return getFinancialSectionPath(getFinancialSection(screenPath(pathname)));
  }

  if (routeName === STOCK_ROUTE) {
    return getStockSectionPath(getStockSection(screenPath(pathname)));
  }

  if (routeName === TRAVEL_ROUTE) {
    return getTravelSectionPath(getTravelSection(screenPath(pathname)));
  }

  if (routeName === ROUTINES_ROUTE) {
    return getRoutineSectionPath(getRoutineSection(screenPath(pathname)));
  }

  return routeName === INVESTMENTS_ROUTE
    ? getInvestmentSectionPath(getInvestmentSection(screenPath(pathname)))
    : undefined;
}

function useAppTabBarViewModel({ navigation, state }: BottomTabBarProps) {
  const { t } = useTranslation();
  const { openModal } = useModalNavigation();
  const breakpoint = useBreakpoint();

  const pathname = usePathname();
  const isWide = breakpoint === "expanded";
  // Spec 165 FR 35: the badge is hidden at 0.
  const inboxCount = useFinancialInboxCount();
  const inboxBadge = inboxCount > 0 ? String(inboxCount) : undefined;
  // Spec 176 FR 13: "Split" is hidden without a family (and while the owners load).
  const visibleRoutinePaths = new Set(
    useVisibleRoutineSections().map((section) => section.path),
  );

  const activeRouteName = state.routes[state.index].name;
  // Spec 177 FR 20: the requests count on "Today" is read only while Routines is the open module.
  const routineBadges = useRoutineBadges({
    enabled: activeRouteName === "routines",
  });
  const activeChildPath = activeChildPathOf(activeRouteName, pathname);

  const items: NavigationRailItem[] = NAVIGATION_ITEMS.map((item) => ({
    badge: item.routeName === FINANCES_ROUTE ? inboxBadge : undefined,
    children: item.children
      ?.filter(
        (child) => !child.requiresFamily || visibleRoutinePaths.has(child.path),
      )
      .map((child) => ({
        badge: child.section === "inbox" ? inboxBadge : undefined,
        ...(child.path === "/routines/today" && routineBadges.today > 0
          ? {
              count: routineBadges.today,
              countLabel: t("routines.nav.todayBadge", {
                count: routineBadges.today,
              }),
              countTestID: routineTestIds.today.navBadge,
            }
          : {}),
        label: t(child.labelKey),
        path: child.path,
        testID: child.testID,
      })),
    icon: item.icon,
    label: t(item.labelKey),
    routeName: item.routeName,
    testID: item.testID,
  }));

  function onTabPress(routeName: string) {
    const landing = SECTIONED_LANDINGS[routeName];

    if (landing) {
      // A module with sections always opens its first one; a re-press on the bottom bar opens the section picker.
      if (!isWide && activeRouteName === routeName) {
        openModal("section_picker");
      } else {
        router.navigate(landing as never);
      }

      return;
    }

    const route = state.routes.find(
      (candidate) => candidate.name === routeName,
    );
    if (!route) {
      return;
    }

    const event = navigation.emit({
      canPreventDefault: true,
      target: route.key,
      type: "tabPress",
    });

    if (route.name !== activeRouteName && !event.defaultPrevented) {
      navigation.dispatch({
        ...CommonActions.navigate(route.name, route.params),
        target: state.key,
      });
    }
  }

  function onChildPress(path: string) {
    // replace: switching sections must not grow the back stack
    router.replace(path as never);
  }

  function onAddPress() {
    openModal("quick_add");
  }

  function onProfilePress() {
    router.push(SETTINGS_PATH as never);
  }

  return {
    activeChildPath,
    activeRouteName,
    isWide,
    items,
    onAddPress,
    onChildPress,
    onProfilePress,
    onTabPress,
    texts: {
      addLabel: t("navigation.quickAdd.button"),
      appName: t("navigation.appName"),
      profileLabel: t("navigation.profileAndSettings"),
      quickAddLabel: t("navigation.quickAdd.button"),
    },
  };
}

export default useAppTabBarViewModel;

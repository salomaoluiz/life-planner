import { usePathname } from "expo-router";
import { useWindowDimensions } from "react-native";

import { RAIL_WIDTH } from "@components/NavigationRail/styles";
import { useTranslation } from "@presentation/i18n";
import { useBreakpoint } from "@presentation/theme";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import { screenPath } from "@screens/Navigation/models/modalPath";

import {
  FINANCIAL_SECTIONS,
  FinancialSection,
  getFinancialSection,
} from "../models/financialSections";
import inboxMaxWidth from "../models/inboxWidth";
import overviewMaxWidth from "../models/overviewWidth";

function sectionMaxWidth(
  section: FinancialSection,
  breakpoint: "compact" | "expanded" | "medium",
  width: number,
) {
  if (section === "overview" && breakpoint === "expanded") {
    return overviewMaxWidth(width, RAIL_WIDTH);
  }
  if (section === "inbox") {
    return inboxMaxWidth(width, RAIL_WIDTH, breakpoint === "expanded");
  }

  return undefined;
}

function useFinancialLayoutViewModel() {
  const { t } = useTranslation();
  const { openModal } = useModalNavigation();
  const breakpoint = useBreakpoint();
  const { width } = useWindowDimensions();
  const section = getFinancialSection(screenPath(usePathname()));
  const current = FINANCIAL_SECTIONS.find((item) => item.section === section);
  const title = current ? t(current.labelKey) : t("navigation.tabs.finances");

  function onTitlePress() {
    openModal("section_picker");
  }

  return {
    // Overview gets the wider column on expanded (spec 052 FR 11); the inbox screen needs two columns (spec 165 F3).
    maxWidth: sectionMaxWidth(section, breakpoint, width),
    // On the wide layout the side menu is the picker, the title is plain text.
    onTitlePress: breakpoint === "expanded" ? undefined : onTitlePress,
    overline: t("navigation.tabs.finances"),
    section,
    // Spec 145 FR 7: the travel mode banner sits on the transactions, month and invoices tabs.
    showTravelBanner: section === "transactions",
    title,
    titleA11yLabel: t("financial.sections.pickerA11yLabel", { section: title }),
  };
}

export default useFinancialLayoutViewModel;

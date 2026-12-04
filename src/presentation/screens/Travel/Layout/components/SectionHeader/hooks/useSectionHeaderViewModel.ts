import { useTranslation } from "@presentation/i18n";
import { useBreakpoint } from "@presentation/theme";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import {
  TRAVEL_SECTIONS,
  TravelSection,
} from "@screens/Travel/Layout/models/travelSections";

function useSectionHeaderViewModel(section: TravelSection, title?: string) {
  const { t } = useTranslation();
  const { openModal } = useModalNavigation();
  const expanded = useBreakpoint() === "expanded";
  const item = TRAVEL_SECTIONS.find(
    (candidate) => candidate.section === section,
  );
  const sectionTitle = t(item?.labelKey ?? "travel.sections.trips");

  function onTitlePress() {
    openModal("section_picker");
  }

  return {
    // On the wide layout the side menu is the picker, the title is plain text.
    onTitlePress: expanded ? undefined : onTitlePress,
    overline: t("navigation.tabs.travel"),
    title: title ?? sectionTitle,
    titleA11yLabel: t("travel.sections.pickerA11yLabel", {
      section: sectionTitle,
    }),
  };
}

export default useSectionHeaderViewModel;

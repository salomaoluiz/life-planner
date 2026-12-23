import { useTranslation } from "@presentation/i18n";
import { useBreakpoint } from "@presentation/theme";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import {
  ROUTINE_SECTIONS,
  RoutineSection,
} from "@screens/Routine/Layout/models/routineSections";

function useSectionHeaderViewModel(section: RoutineSection, title?: string) {
  const { t } = useTranslation();
  const { openModal } = useModalNavigation();
  const expanded = useBreakpoint() === "expanded";
  const item = ROUTINE_SECTIONS.find(
    (candidate) => candidate.section === section,
  );
  const sectionTitle = t(item?.labelKey ?? "routines.sections.routines");

  function onTitlePress() {
    openModal("section_picker");
  }

  return {
    // On the wide layout the side menu is the picker, the title is plain text.
    onTitlePress: expanded ? undefined : onTitlePress,
    overline: t("navigation.tabs.routines"),
    title: title ?? sectionTitle,
    titleA11yLabel: t("routines.sections.pickerA11yLabel", {
      section: sectionTitle,
    }),
  };
}

export default useSectionHeaderViewModel;

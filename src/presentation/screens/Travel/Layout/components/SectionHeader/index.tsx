import { ReactNode } from "react";

import { ScreenHeader } from "@components";
import NotificationBell from "@screens/Notifications/containers/NotificationBell";
import { TravelSection } from "@screens/Travel/Layout/models/travelSections";

import useSectionHeaderViewModel from "./hooks/useSectionHeaderViewModel";

export interface SectionHeaderProps {
  actions?: ReactNode;
  section: TravelSection;
  subtitle?: string;
  testID?: string;
  // The detail of a section names itself (a trip); the section stays in the picker.
  title?: string;
}

// Spec 143 FR 25: the header of the travel sections, like finances, investments and stock: the module as overline and
// the section as title. Below the wide layout the title opens the section picker.
function SectionHeader(props: SectionHeaderProps) {
  const vm = useSectionHeaderViewModel(props.section, props.title);

  return (
    <ScreenHeader
      actions={
        <>
          {props.actions}
          <NotificationBell />
        </>
      }
      onTitlePress={vm.onTitlePress}
      overline={vm.overline}
      subtitle={props.subtitle}
      testID={props.testID ?? "travel.layout.section-picker"}
      title={vm.title}
      titleAccessibilityLabel={vm.titleA11yLabel}
    />
  );
}

export default SectionHeader;

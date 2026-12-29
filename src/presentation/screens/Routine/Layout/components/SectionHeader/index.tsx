import { ReactNode } from "react";

import { ScreenHeader } from "@components";
import NotificationBell from "@screens/Notifications/containers/NotificationBell";
import { RoutineSection } from "@screens/Routine/Layout/models/routineSections";

import useSectionHeaderViewModel from "./hooks/useSectionHeaderViewModel";

export interface SectionHeaderProps {
  actions?: ReactNode;
  section: RoutineSection;
  subtitle?: string;
  testID?: string;
  title?: string;
}

// Spec 173 FR 29: the header of the routines sections, like Trips: the module as overline and the section as title.
// Below the wide layout the title opens the section picker.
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
      testID={props.testID ?? "routines.layout.section-picker"}
      title={vm.title}
      titleAccessibilityLabel={vm.titleA11yLabel}
    />
  );
}

export default SectionHeader;

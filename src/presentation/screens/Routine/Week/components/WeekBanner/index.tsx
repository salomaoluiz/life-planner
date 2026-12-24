import { Callout, Text } from "@components";
import routineTestIds from "@screens/Routine/testIds";

export interface WeekBannerProps {
  message: string;
}

// Spec 178 FR 16: an old week is view-only past the mark window (warning tint, 13/700).
function WeekBanner({ message }: WeekBannerProps) {
  return (
    <Callout testID={routineTestIds.week.banner} tone="warning">
      <Text.Caption size={13} tone="warning" value={message} weight="700" />
    </Callout>
  );
}

export default WeekBanner;

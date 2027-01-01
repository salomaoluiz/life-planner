import { StackedColumns } from "@components";
import { useTranslation } from "@presentation/i18n";
import UpcomingUIModel from "@screens/Financial/Inbox/models/UpcomingUIModel";
import { upcomingTone } from "@screens/Financial/utils/upcomingFormat";

interface Props {
  gap?: number;
  height?: number;
  model: UpcomingUIModel;
  testID?: string;
}

// Spec 172 FR 11/12: one stacked bar per month of the horizon (financing at the bottom, goal in the middle, reinvestment
// on top), all on one scale. Heights follow the filtered items.
function UpcomingBars({ gap, height, model, testID }: Props) {
  const { t } = useTranslation();

  return (
    <StackedColumns
      accessibilityLabel={t("financial.inbox.upcoming.title")}
      axis={model.axis}
      columns={model.bars.map((bar) => ({
        key: bar.month,
        segments: (["FINANCING", "GOAL", "REINVESTMENT"] as const).map(
          (source) => ({
            tone: upcomingTone(source),
            value: bar.stacks[source],
          }),
        ),
      }))}
      gap={gap}
      height={height}
      testID={testID}
    />
  );
}

export default UpcomingBars;

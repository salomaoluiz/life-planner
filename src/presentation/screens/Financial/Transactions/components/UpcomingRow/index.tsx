import { memo } from "react";

import InboxItemDTO from "@application/dto/financial/InboxItemDTO";
import { AmountText, Badge, IconTile, ListItem } from "@components";
import { useTranslation } from "@presentation/i18n";
import {
  upcomingFilterKey,
  upcomingPillKey,
  upcomingTone,
} from "@screens/Financial/utils/upcomingFormat";
import { InboxRowUIModel } from "@screens/Home/models/InboxUIModel";

interface Props {
  onPress: (item: InboxItemDTO) => void;
  row: InboxRowUIModel;
}

// Spec 172 FR 16: an upcoming item (a financing installment, a goal month, an estimated reinvestment) in a future month
// of the list: projected style (dashed ring, lighter), the origin pill and the minus sign. No menu: a tap opens the
// origin, since an upcoming item cannot be recorded yet.
function UpcomingRow({ onPress, row }: Props) {
  const { t } = useTranslation();
  const item = row.value;
  const source =
    item.source === "GOAL" || item.source === "REINVESTMENT"
      ? item.source
      : "FINANCING";
  const tone = upcomingTone(source);
  const testID = `financial.transactions.upcomingRow.${row.id}`;
  const subtitle =
    source === "GOAL"
      ? [row.accountName, row.destinationName].filter(Boolean).join(" → ")
      : [
          row.accountName,
          source === "REINVESTMENT"
            ? t("financial.inbox.upcoming.line.reinvestment")
            : t(upcomingFilterKey(source)),
        ]
          .filter(Boolean)
          .join(" · ");

  return (
    <ListItem
      divider
      inset
      leading={<IconTile dashed name={row.icon} tone={tone} />}
      meta={
        <Badge
          label={t(upcomingPillKey(source))}
          testID={`${testID}-pill`}
          tone={tone}
        />
      }
      onPress={() => onPress(item)}
      subtitle={subtitle}
      testID={testID}
      title={row.description}
      trailing={
        <AmountText
          currency={row.currency}
          size="body"
          type="EXPENSE"
          value={row.amount}
        />
      }
    />
  );
}

export default memo(UpcomingRow);

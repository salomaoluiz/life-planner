import { View } from "react-native";

import { AmountText, Card, IconTile, Text } from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import { DEFAULT_CURRENCY } from "@domain/entities/financial/Currency";
import { UpcomingInboxSource } from "@domain/entities/financial/FinancialInboxUpcomingEntity";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import { OriginLine } from "@screens/Financial/Inbox/models/originLine";
import { upcomingTone } from "@screens/Financial/utils/upcomingFormat";

import UpcomingLine from "../UpcomingLine";
import useStyles from "./styles";

interface NextItem {
  amount: number;
  dateText: string;
  description: string;
}

interface Props {
  // The open items of the origin (rendered by the screen), above the line.
  children?: React.ReactNode;
  icon?: string;
  line: null | OriginLine;
  // The next upcoming item shown on its own, without buttons, when the origin has no open item.
  next: NextItem | null;
  onOpenUpcoming: () => void;
  originId: string;
  source: UpcomingInboxSource;
  testID?: string;
}

function defaultIcon(source: UpcomingInboxSource) {
  if (source === "FINANCING") {
    return "home-city-outline";
  }

  return source === "GOAL" ? "piggy-bank-outline" : "cash-refund";
}

// Spec 172 FR 8/10: the card of one origin (financing, goal or reinvestment owner): its open items, or its next
// upcoming item without buttons (dashed card), and the "+N upcoming" line that opens the "Next 12 months" modal.
function InboxOriginCard({
  children,
  icon,
  line,
  next,
  onOpenUpcoming,
  originId,
  source,
  testID,
}: Props) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const id = testID ?? `financial.inbox.originCard.${source}.${originId}`;

  return (
    <Card padding="none" testID={id} variant={next ? "dashed" : "default"}>
      {next ? (
        <View style={styles.nextRow} testID={`${id}.next`}>
          <IconTile
            dashed
            name={icon ?? defaultIcon(source)}
            tone={upcomingTone(source)}
          />
          <View style={styles.nextBody}>
            <Text.BodyStrong
              numberOfLines={1}
              tone="secondary"
              value={next.description}
            />
            {line?.status ? (
              <Text.Caption
                tone="income"
                value={t(line.status.key, { month: line.status.month })}
              />
            ) : null}
            <Text.Caption
              tone="secondary"
              value={t("financial.inbox.upcoming.next", {
                amount: formatAmount(
                  next.amount,
                  languageTag,
                  DEFAULT_CURRENCY,
                ),
                date: next.dateText,
                month: line?.next?.monthText ?? "",
              })}
            />
          </View>
          <View style={styles.nextTrailing}>
            <AmountText
              currency={DEFAULT_CURRENCY}
              size="body"
              tone="secondary"
              value={next.amount}
            />
          </View>
        </View>
      ) : (
        <View style={styles.rows}>{children}</View>
      )}
      {line ? (
        <UpcomingLine
          line={line}
          onPress={onOpenUpcoming}
          source={source}
          testID={`financial.inbox.originCard.upcomingLine.${originId}`}
        />
      ) : null}
    </Card>
  );
}

export default InboxOriginCard;

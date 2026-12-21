import { router } from "expo-router";

import { Text, Touchable } from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import {
  CurrencyCode,
  DEFAULT_CURRENCY,
} from "@domain/entities/financial/Currency";
import { useLocaleTag, useTranslation } from "@presentation/i18n";

interface Props {
  // Net cents of the open "To record" items inside the number above (negative = expenses).
  amountCents: number;
  count: number;
  currency?: CurrencyCode;
  // Only the places that already sign the figure themselves pass it (the share is a net amount).
  onPress?: () => void;
  // `financial.inboxShare.<place>`
  place: string;
}

const ZERO_WIDTH_MINUS = "−";

// Spec 166 FR 20: "includes − R$ 503,40 to record" under a projected number; tapping opens the inbox screen.
// No items, no line.
function InboxShareLine(props: Props) {
  const { t } = useTranslation();
  const localeTag = useLocaleTag();

  if (props.count <= 0) {
    return null;
  }

  const sign = props.amountCents < 0 ? `${ZERO_WIDTH_MINUS} ` : "";
  const amount = `${sign}${formatAmount(
    Math.abs(props.amountCents),
    localeTag,
    props.currency ?? DEFAULT_CURRENCY,
  )}`;

  return (
    <Touchable
      accessibilityRole="link"
      minTouchTarget={false}
      onPress={
        props.onPress ?? (() => router.push("/financial/inbox" as never))
      }
      testID={`financial.inboxShare.${props.place}`}
    >
      <Text.Caption
        tone="warning"
        value={t("financial.inbox.includes", { amount })}
      />
    </Touchable>
  );
}

export default InboxShareLine;

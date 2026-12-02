import { Text as RNText } from "react-native";

import { useTextStyle } from "@components/Text/styles";
import { TextMode } from "@components/Text/types";
import { CurrencyCode } from "@domain/entities/financial/Currency";
import { useLocaleTag } from "@presentation/i18n";

import { AmountType, formatAmount, formatPlainAmount } from "./formatAmount";

export interface AmountTextProps {
  currency: CurrencyCode;
  /** Shrinks the text up to 15% before it would be cut (never ellipsizes). */
  fit?: boolean;
  /** Overrides the font size of `size` (px). */
  fontSize?: number;
  /** Drops the currency symbol; the caller names the currency once. */
  hideSymbol?: boolean;
  /** Printed before the figure ("+" / "−"), for tables that do not tell income from expense by color only. */
  sign?: string;
  size?: "body" | "caption" | "display" | "heading";
  /** Spec 061: a row that is being deleted. */
  strikethrough?: boolean;
  testID?: string;
  tone?: "expense" | "income" | "primary" | "secondary";
  type?: AmountType;
  value: number;
}

const modes = {
  body: TextMode.BodyStrong,
  caption: TextMode.Caption,
  display: TextMode.Display,
  heading: TextMode.Heading,
};

function AmountText(props: AmountTextProps) {
  const localeTag = useLocaleTag();
  const style = useTextStyle(modes[props.size ?? "body"], {
    tabular: true,
    tone:
      props.tone ??
      getTypeTone(props.type) ??
      (props.size === "caption" ? "secondary" : "primary"),
    value: "",
  });

  const text = props.hideSymbol
    ? formatPlainAmount(
        props.type ? Math.abs(props.value) : props.value,
        localeTag,
        props.currency,
      )
    : formatAmount(props.value, localeTag, props.currency, props.type);
  const sized = props.fontSize
    ? [style, { fontSize: props.fontSize, lineHeight: undefined }]
    : style;

  return (
    <RNText
      adjustsFontSizeToFit={props.fit}
      minimumFontScale={props.fit ? 0.85 : undefined}
      numberOfLines={1}
      style={
        props.strikethrough
          ? [sized, { textDecorationLine: "line-through" }]
          : sized
      }
      testID={props.testID}
    >
      {props.hideSymbol && props.type === "EXPENSE" && props.value !== 0
        ? `−${text}`
        : `${props.sign ?? ""}${text}`}
    </RNText>
  );
}

function getTypeTone(type?: AmountType) {
  if (type === "INCOME") {
    return "income";
  }

  return type === "EXPENSE" ? "expense" : undefined;
}

export default AmountText;

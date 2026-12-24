import { ReactNode } from "react";

export enum TextMode {
  Body = "body",
  BodyStrong = "bodyStrong",
  Caption = "caption",
  Display = "display",
  Heading = "heading",
  Overline = "overline",
  Tab = "tab",
  Title = "title",
}

export interface TextProps {
  accessibilityLiveRegion?: "assertive" | "none" | "polite";
  accessibilityRole?: "header";
  align?: "center" | "left" | "right";
  /** Legacy, kept until spec 014: use Text.BodyStrong */
  bold?: boolean;
  /** Nested texts (a bold part inside a sentence) so the spaces between them are kept; replaces `value` */
  children?: ReactNode;
  /** Legacy for screens, kept until spec 014: use `tone`. Kit internals may pass token colors. */
  color?: string;
  /** Spec 177: the line height in px when the design asks for one (1.5 on the summary lines); with `size` only */
  lineHeight?: number;
  /** Monospace face for codes and token prefixes (spec 165) */
  monospace?: boolean;
  numberOfLines?: number;
  /** Spec 177: the exact size in px of a design that asks for a step the scale lacks (11-16 and 22-28: the badge, the
   * request card, the dialog title); the line height follows (x 1.4). Pair it with `weight`. */
  size?: number;
  /** Spec 061: a row that is being deleted. */
  strikethrough?: boolean;
  tabular?: boolean;
  testID?: string;
  /** Legacy, kept until spec 014: use `align` */
  textAlign?: "center" | "left" | "right";
  tone?: TextTone;
  value?: string;
  /** Spec 177: the Manrope weight (500-800) of that design step; keeps the family of the loaded font file */
  weight?: "500" | "600" | "700" | "800";
}

export type TextTone =
  | "accent"
  | "expense"
  | "income"
  | "primary"
  | "secondary"
  | "warning";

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
  /** Monospace face for codes and token prefixes (spec 165) */
  monospace?: boolean;
  numberOfLines?: number;
  /** Spec 061: a row that is being deleted. */
  strikethrough?: boolean;
  tabular?: boolean;
  testID?: string;
  /** Legacy, kept until spec 014: use `align` */
  textAlign?: "center" | "left" | "right";
  tone?: TextTone;
  value?: string;
}

export type TextTone =
  | "accent"
  | "expense"
  | "income"
  | "primary"
  | "secondary"
  | "warning";

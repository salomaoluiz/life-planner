import { StyleSheet, View } from "react-native";

import {
  Badge,
  Button,
  Card,
  ErrorState,
  ProgressBar,
  Text,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useKitTheme } from "@components/utils/useKitTheme";
import {
  InvestmentReviewContext,
  InvestmentReviewContextClass,
} from "@domain/entities/investment/ReviewEntities";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import { formatBp } from "@screens/Investment/Allocation/models/allocationModel";
import {
  formatDay,
  formatMoney,
  formatPercent,
  formatTime,
  resultTone,
} from "@screens/Investment/models/format";
import reviewsTestIds from "@screens/Investment/Reviews/testIds";

import { ReviewModalVM } from "../hooks";
import {
  bpFraction,
  hasSector,
  isLocalDay,
  limitBar,
  limitKind,
  localDayOf,
} from "../models/panelModel";

const ids = reviewsTestIds.panel;
const STATUS_LABELS: Record<
  InvestmentReviewContextClass["status"],
  TranslationKeys
> = {
  ABOVE: "investment.review.panel.above",
  BELOW: "investment.review.panel.below",
  NO_TARGET: "investment.review.panel.noTarget",
  ON_TARGET: "investment.review.panel.onTarget",
};
const DASH = "—";

interface SupportPanelProps {
  // Narrow web layout: the panel is the first block of the right column and can be folded.
  collapsible?: boolean;
  // The mobile sheet draws its own title.
  hideTitle?: boolean;
  vm: ReviewModalVM;
}

// "Data to answer" (spec 170 FR 16-21): the stored numbers that answer the matrix questions, so the owner does not
// leave the modal. Every block has its empty state; the matrix never waits for it and keeps working if it fails.
function SupportPanel({ collapsible, hideTitle, vm }: SupportPanelProps) {
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const { spacing } = useKitTheme();
  const { panel } = vm;
  const data = panel.data;
  const styles = StyleSheet.create({
    blockHead: {
      alignItems: "center",
      flexDirection: "row",
      gap: spacing.sm,
      justifyContent: "space-between",
    },
    body: { gap: spacing.md },
    card: { gap: spacing.sm },
    grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
    head: {
      alignItems: "baseline",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: spacing.sm,
      justifyContent: "space-between",
    },
    row: {
      alignItems: "center",
      flexDirection: "row",
      gap: spacing.sm,
      justifyContent: "space-between",
    },
    rowStart: {
      alignItems: "center",
      flex: 1,
      flexDirection: "row",
      flexWrap: "wrap",
      gap: spacing.sm,
    },
    stat: { flexBasis: 96, flexGrow: 1, gap: spacing.xxs },
    ticker: { minWidth: 56 },
  });

  function money(cents: number) {
    return formatMoney(cents, "BRL", localeTag);
  }

  function quoteLine(context: InvestmentReviewContext) {
    const asOf = context.quotes.asOf;

    if (!asOf) {
      return undefined;
    }

    const time = formatTime(asOf, localeTag);

    return isLocalDay(asOf, panel.today)
      ? t("investment.review.panel.quoteToday", { time })
      : t("investment.review.panel.quoteAt", {
          date: formatDay(localDayOf(asOf), localeTag),
          time,
        });
  }

  // One limit row: the share with its limit, a bar with a tick at the limit and the room line (text always, never
  // color alone).
  function renderLimit(
    label: string,
    currentBp: null | number,
    maxBp: null | number,
    roomCents: null | number,
    testID: string,
    roomTestID: string,
  ) {
    const kind = limitKind(currentBp, maxBp);
    const bar = limitBar(currentBp, maxBp);
    let room: undefined | { text: string; tone: "income" | "warning" };

    if (roomCents !== null && kind !== "none") {
      const amount = money(Math.abs(roomCents));

      if (kind === "over") {
        room = {
          text: t("investment.review.panel.overLimit", { amount }),
          tone: "warning",
        };
      } else if (kind === "near") {
        room = {
          text: t("investment.review.panel.nearLimit", { amount }),
          tone: "warning",
        };
      } else {
        room = {
          text: t("investment.review.panel.room", { amount }),
          tone: "income",
        };
      }
    }

    return (
      <View style={styles.card}>
        <View style={styles.row}>
          <Text.Body value={label} />
          <View style={styles.rowStart}>
            <Text.BodyStrong
              value={currentBp === null ? DASH : formatBp(currentBp, localeTag)}
            />
            {maxBp === null ? null : (
              <Text.Caption
                tone="secondary"
                value={`· ${t("investment.review.panel.max", {
                  value: formatBp(maxBp, localeTag),
                })}`}
              />
            )}
          </View>
        </View>
        <ProgressBar
          accessibilityLabel={label}
          markAt={bar.tick}
          progress={bar.progress}
          testID={testID}
          tone={kind === "near" || kind === "over" ? "warning" : "accent"}
        />
        {room ? (
          <Text.Caption
            testID={roomTestID}
            tone={room.tone}
            value={room.text}
          />
        ) : null}
      </View>
    );
  }

  function renderConcentration(context: InvestmentReviewContext) {
    const { concentration } = context;

    return (
      <Card testID={ids.concentration}>
        <View style={styles.body}>
          <View style={styles.blockHead}>
            <Text.BodyStrong
              value={t("investment.review.panel.concentration")}
            />
            <Button.Ghost
              label={t("investment.review.panel.adjustLimits")}
              onPress={panel.onAdjustLimits}
              testID={ids.adjustLimits}
            />
          </View>
          {renderLimit(
            t("investment.review.panel.inPortfolio"),
            concentration.portfolioBp,
            concentration.maxPortfolioBp,
            concentration.portfolioRoomCents,
            ids.portfolioBar,
            ids.portfolioRoom,
          )}
          {renderLimit(
            t("investment.review.panel.inClass", {
              class: t(
                `investment.classGroup.${context.assetClass.assetClass}` as TranslationKeys,
              ),
            }),
            concentration.classBp,
            concentration.maxClassBp,
            concentration.classRoomCents,
            ids.classBar,
            ids.classRoom,
          )}
          <View style={styles.row} testID={ids.ideal}>
            <Text.Caption
              tone="secondary"
              value={t("investment.review.panel.ideal")}
            />
            <Text.BodyStrong
              value={
                concentration.idealInClassBp === null
                  ? DASH
                  : formatBp(concentration.idealInClassBp, localeTag)
              }
            />
          </View>
        </View>
      </Card>
    );
  }

  function renderSector(context: InvestmentReviewContext) {
    const { sector } = context;
    const named = hasSector(sector.name);

    return (
      <Card>
        <View style={styles.body}>
          <View style={styles.blockHead}>
            <Text.BodyStrong value={t("investment.review.panel.sector")} />
            {named ? (
              <Button.Secondary
                label={t("investment.review.panel.edit")}
                onPress={panel.onSectorOpen}
                testID={ids.sectorEdit}
              />
            ) : (
              <Button.Ghost
                label={t("investment.review.panel.noSector")}
                onPress={panel.onSectorOpen}
                testID={ids.sectorEdit}
              />
            )}
          </View>
          {named ? (
            <View style={styles.row}>
              <View style={styles.rowStart}>
                <Text.BodyStrong
                  testID={ids.sectorName}
                  value={sector.name ?? ""}
                />
                <Text.Caption
                  tone="secondary"
                  value={`· ${t(
                    sector.source === "MANUAL"
                      ? "investment.review.panel.sectorManual"
                      : "investment.review.panel.sectorAuto",
                  )}`}
                />
              </View>
              <Text.Caption
                tone="secondary"
                value={t("investment.review.panel.sectorShare", {
                  count: sector.assetCount,
                  share: formatBp(sector.portfolioBp, localeTag),
                })}
              />
            </View>
          ) : null}
          {context.topPositions.length > 0 ? (
            <Text.Caption
              tone="secondary"
              value={t("investment.review.panel.topPositions")}
            />
          ) : null}
          {context.topPositions.map((position) => (
            <View
              key={position.assetId}
              style={styles.row}
              testID={ids.topPosition(position.assetId)}
            >
              <View style={styles.rowStart}>
                <View style={styles.ticker}>
                  <Text.BodyStrong value={position.ticker ?? position.name} />
                </View>
                <Text.Caption
                  numberOfLines={1}
                  tone="secondary"
                  value={hasSector(position.sector) ? position.sector : ""}
                />
                {named && position.sameSector ? (
                  <Badge
                    label={t("investment.review.panel.sameSector")}
                    testID={ids.sameSector(position.assetId)}
                    tone="warning"
                  />
                ) : null}
              </View>
              <Text.BodyStrong
                value={formatBp(position.portfolioBp, localeTag)}
              />
            </View>
          ))}
        </View>
      </Card>
    );
  }

  function renderClass(context: InvestmentReviewContext) {
    const item = context.assetClass;
    const gap = item.gapCents;
    let gapText = "";

    if (gap !== null && gap !== 0) {
      gapText =
        gap < 0
          ? t("investment.review.panel.gapOver", { amount: money(-gap) })
          : t("investment.review.panel.gapMissing", { amount: money(gap) });
    }

    return (
      <Card testID={ids.classBlock}>
        <View style={styles.card}>
          <View style={styles.blockHead}>
            <Text.BodyStrong
              value={t("investment.review.panel.classTitle", {
                class: t(
                  `investment.classGroup.${item.assetClass}` as TranslationKeys,
                ),
              })}
            />
            <Badge
              label={t(STATUS_LABELS[item.status])}
              tone={
                item.status === "ABOVE" || item.status === "BELOW"
                  ? "warning"
                  : "neutral"
              }
            />
          </View>
          {item.targetBp === null ? null : (
            <Text.Body
              value={[
                t("investment.review.panel.targetLine", {
                  current:
                    item.currentBp === null
                      ? DASH
                      : formatBp(item.currentBp, localeTag),
                  target: formatBp(item.targetBp, localeTag),
                }),
                gapText,
              ]
                .filter((part) => part !== "")
                .join(" · ")}
            />
          )}
        </View>
      </Card>
    );
  }

  function renderPrice(context: InvestmentReviewContext) {
    const { price } = context;
    function signed(bp: null | number) {
      return bp === null ? DASH : formatPercent(bpFraction(bp), localeTag);
    }
    const stats: {
      key: string;
      label: string;
      tone?: "expense" | "income" | "secondary";
      value: string;
    }[] = [
      {
        key: "average",
        label: t("investment.review.panel.averagePrice"),
        value:
          price.averagePriceCents === null
            ? DASH
            : money(price.averagePriceCents),
      },
      {
        key: "quote",
        label: t("investment.review.panel.quote"),
        value:
          price.unitPriceCents === null ? DASH : money(price.unitPriceCents),
      },
      {
        key: "result",
        label: t("investment.review.panel.result"),
        tone: resultTone(price.resultBp),
        value: signed(price.resultBp),
      },
      {
        key: "change",
        label: t("investment.review.panel.change12m"),
        tone: resultTone(price.change12mBp),
        value: signed(price.change12mBp),
      },
      {
        key: "incomes",
        label: t("investment.review.panel.incomes12m"),
        value:
          price.incomes12mCents === null ? DASH : money(price.incomes12mCents),
      },
      {
        key: "yield",
        label: t("investment.review.panel.yieldOnCost"),
        value:
          price.yieldOnCostBp === null
            ? DASH
            : formatBp(price.yieldOnCostBp, localeTag),
      },
    ];

    return (
      <Card testID={ids.price}>
        <View style={styles.grid}>
          {stats.map((stat) => (
            <View key={stat.key} style={styles.stat}>
              <Text.Caption tone="secondary" value={stat.label} />
              <Text.BodyStrong tone={stat.tone} value={stat.value} />
            </View>
          ))}
        </View>
      </Card>
    );
  }

  function renderBody() {
    if (panel.isError) {
      return (
        <ErrorState
          message={t("investment.review.panel.error")}
          onRetry={panel.onRetry}
          retryLabel={t("investment.review.panel.retry")}
          testID={ids.error}
        />
      );
    }
    if (!data) {
      return (
        <View style={styles.body} testID={ids.loading}>
          <Skeleton.Card />
          <Skeleton.Card />
          <Skeleton.Card />
        </View>
      );
    }

    return (
      <View style={styles.body}>
        {renderConcentration(data)}
        {renderSector(data)}
        {renderClass(data)}
        {renderPrice(data)}
      </View>
    );
  }

  return (
    <View style={styles.body} testID={ids.root}>
      <View style={styles.head}>
        {hideTitle ? null : (
          <Text.Heading value={t("investment.review.panel.title")} />
        )}
        <View style={styles.rowStart}>
          {data && quoteLine(data) ? (
            <Text.Caption tone="secondary" value={quoteLine(data) as string} />
          ) : null}
          {data?.quotes.stale ? (
            <Badge
              label={t("investment.review.panel.stale")}
              testID={ids.stale}
              tone="warning"
            />
          ) : null}
        </View>
        {collapsible ? (
          <Button.Ghost
            label={t(
              panel.hidden
                ? "investment.review.panel.show"
                : "investment.review.panel.hide",
            )}
            onPress={panel.onToggle}
            testID={ids.toggle}
          />
        ) : null}
      </View>
      {collapsible && panel.hidden ? null : renderBody()}
    </View>
  );
}

export default SupportPanel;

import { RefreshControl, ScrollView, View } from "react-native";

import {
  AdaptiveViewProps,
  Badge,
  Button,
  Callout,
  Card,
  ChipGroup,
  ConfirmDialog,
  ErrorState,
  IconTile,
  ProgressBar,
  StatTile,
  Text,
} from "@components";
import Skeleton from "@components/Skeleton";
import { GoalSourceEntity } from "@domain/entities/financial/GoalEntity";
import { useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import UpcomingLine from "@screens/Financial/components/UpcomingLine";
import {
  formatMoney,
  itemDateText,
  monthText,
  nextMonthOf,
  percentText,
  shortMonthText,
  sourceKindKey,
  sourceModeKey,
  STATE_KEYS,
  STATE_TONES,
} from "@screens/Financial/Goals/models/goalFormat";

import { GoalDetailVM } from "../hooks";
import useStyles from "../styles";
import detailTestIds from "../testIds";

// Spec 168 FR 26 and the "Detalhe" / "Celular" artboards: header, four tiles, the month item, where the money is kept
// and the Mês a mês | Plano até o prazo panel (one column on mobile: the blocks wrap, the item block comes first).
function Wide({ vm }: AdaptiveViewProps<GoalDetailVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const tag = vm.languageTag;
  const goal = vm.goal;

  if (vm.isNotFound) {
    return (
      <ErrorState
        message={t("financial.goals.detail.notFound")}
        onRetry={vm.onRetry}
        retryLabel={t("common.actions.tryAgain")}
      />
    );
  }
  if (!goal || vm.isLoading) {
    return <Skeleton.ListItem testID="goal-detail-skeleton" />;
  }

  const current = goal.current;
  const currentMonth = current?.month ?? vm.today.slice(0, 7);
  const month = monthText(currentMonth, tag);
  const origin = goal.originAccountId
    ? (vm.accountNames.get(goal.originAccountId) ?? "")
    : "";
  const destination = goal.sources[0]?.name ?? "";
  const ownerLabel = vm.isPersonal
    ? t("financial.common.personal")
    : vm.ownerName;
  const maxBar = Math.max(
    1,
    ...(vm.detail?.months ?? []).flatMap((entry) => [
      entry.cameIn,
      entry.needed,
    ]),
  );

  function sourceMeta(source: GoalSourceEntity) {
    const modeKey = sourceModeKey(source);
    const parts = [t(sourceKindKey(source))];

    if (modeKey) {
      parts.push(t(modeKey).toLowerCase());
    }
    if (source.cap) {
      parts.push(
        t("financial.goals.detail.source.cap", {
          amount: formatMoney(source.cap, tag),
        }),
      );
    }
    if (source.archived) {
      parts.push(t("financial.goals.detail.source.archived"));
    }
    if (source.rateMissing) {
      parts.push(t("financial.goals.detail.source.rateMissing"));
    }

    return parts.join(" · ");
  }

  function renderItem() {
    const item = current?.item;

    if (current && !current.skipped && current.left === 0) {
      return (
        <Text.BodyStrong value={t("financial.goals.monthDone", { month })} />
      );
    }
    if (!goal || !current || !item) {
      return (
        <Text.Caption
          tone="secondary"
          value={t("financial.goals.detail.noItem")}
        />
      );
    }
    if (item.status === "DISCARDED" || current.skipped) {
      return (
        <View style={styles.itemRow}>
          <View style={styles.itemText}>
            <Text.Body
              value={t("financial.goals.skipped", {
                amount: formatMoney(current.left, tag),
                month,
                next: monthText(nextMonthOf(current.month), tag),
              })}
            />
          </View>
          <Button.Ghost
            inline
            label={t("financial.goals.detail.undo")}
            onPress={vm.onUndo}
            testID={detailTestIds.itemUndo}
          />
        </View>
      );
    }
    if (item.status === "RECORDED" || current.left === 0) {
      return (
        <Text.BodyStrong value={t("financial.goals.monthDone", { month })} />
      );
    }

    return (
      <>
        <View style={styles.itemRow}>
          <IconTile name="swap-horizontal" tone="accent" />
          <View style={styles.itemText}>
            <Text.BodyStrong
              value={t("financial.goals.inbox.description", {
                name: goal.name,
              })}
            />
            <Text.Caption
              tone="secondary"
              value={t("financial.goals.detail.itemMeta", {
                date: itemDateText(current.month, goal.itemDay, tag),
                destination,
                origin,
              })}
            />
          </View>
          <Text.Heading value={formatMoney(current.left, tag)} />
        </View>
        <View style={styles.actions}>
          <Button.Primary
            disabled={!vm.canLaunch}
            label={t("financial.goals.detail.launch")}
            onPress={vm.onLaunch}
            testID={detailTestIds.itemLaunch}
          />
          <Button.Secondary
            label={t("financial.goals.skip")}
            onPress={vm.onSkip}
            testID={detailTestIds.itemSkip}
          />
        </View>
      </>
    );
  }

  return (
    <View style={styles.root} testID={detailTestIds.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            onRefresh={vm.onRefresh}
            refreshing={vm.isRefreshing}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <IconTile
            color={goal.color ?? undefined}
            name={goal.icon ?? undefined}
            size="lg"
            tone="accent"
          />
          <View style={styles.headerText}>
            <Text.Title value={goal.name} />
            <Text.Caption
              tone="secondary"
              value={
                origin
                  ? t("financial.goals.detail.subtitle", {
                      account: origin,
                      day: goal.itemDay,
                      owner: ownerLabel,
                    })
                  : t("financial.goals.detail.subtitleNoOrigin", {
                      day: goal.itemDay,
                      owner: ownerLabel,
                    })
              }
            />
          </View>
          <Badge
            label={t(STATE_KEYS[goal.state])}
            tone={STATE_TONES[goal.state]}
          />
        </View>
        <View style={styles.actions}>
          <Button.Secondary
            label={t("financial.goals.action.edit")}
            onPress={vm.onEdit}
            testID={detailTestIds.action("edit")}
          />
          {goal.archived ? (
            <Button.Ghost
              label={t("financial.goals.action.reactivate")}
              onPress={vm.onReactivate}
              testID={detailTestIds.action("reactivate")}
            />
          ) : (
            <Button.Ghost
              label={t("financial.goals.action.archive")}
              onPress={vm.onArchive}
              testID={detailTestIds.action("archive")}
            />
          )}
          <Button.Ghost
            label={t("financial.goals.action.delete")}
            onPress={vm.onDelete}
            testID={detailTestIds.action("delete")}
            tone="expense"
          />
        </View>
        {vm.errorMessageKey ? (
          <Callout tone="expense">
            <Text.Caption tone="expense" value={t(vm.errorMessageKey)} />
          </Callout>
        ) : null}
        <View style={styles.tiles} testID={detailTestIds.tiles}>
          <View style={styles.tile}>
            <StatTile
              extra={{
                text: t("financial.goals.detail.savedOf", {
                  percent: Math.round(goal.percentBp / 100),
                  target: formatMoney(goal.target, tag),
                }),
              }}
              label={t("financial.goals.detail.saved")}
              value={formatMoney(goal.saved, tag)}
            />
            <ProgressBar
              accessibilityLabel={percentText(goal.percentBp)}
              progress={goal.percentBp / 10000}
            />
          </View>
          <View style={styles.tile}>
            <StatTile
              extra={{
                text: t(
                  pluralKey(
                    "financial.goals.detail.missingUntil",
                    goal.monthsLeft,
                  ),
                  {
                    count: goal.monthsLeft,
                    current: month,
                    month: shortMonthText(goal.deadlineMonth, tag),
                  },
                ),
              }}
              label={t("financial.goals.detail.missing")}
              value={formatMoney(goal.left, tag)}
            />
          </View>
          <View style={styles.tile}>
            <StatTile
              extra={{
                text: t("financial.goals.detail.monthFormula", {
                  months: goal.monthsLeft,
                }),
              }}
              label={t("financial.goals.detail.monthAmount", { month })}
              value={formatMoney(current?.needed ?? 0, tag)}
            />
          </View>
          <View style={styles.tile}>
            <StatTile
              extra={{
                text: t("financial.goals.detail.cameInMonth", {
                  amount: formatMoney(current?.cameIn ?? 0, tag),
                  month,
                }),
              }}
              label={t("financial.goals.detail.leftThisMonth")}
              value={formatMoney(current?.left ?? 0, tag)}
            />
          </View>
        </View>
        <View style={styles.columns}>
          <View style={styles.main}>
            <Card>
              <Text.Heading value={t("financial.goals.detail.itemTitle")} />
              {renderItem()}
              {vm.upcomingLine.line ? (
                <UpcomingLine
                  line={vm.upcomingLine.line}
                  onPress={vm.upcomingLine.onOpen}
                  source="GOAL"
                  testID={`financial.inbox.originCard.upcomingLine.${goal.id}`}
                />
              ) : null}
            </Card>
            <Card>
              <Text.Heading value={t("financial.goals.form.sources")} />
              {goal.sources.map((source) => {
                // The account or the investment: what an overlap names (the row id of the source is not shown).
                const entityId =
                  source.accountId ?? source.assetId ?? source.id;
                const overlaps = (vm.detail?.goal.overlaps ?? []).filter(
                  (overlap) =>
                    overlap.sourceId === entityId ||
                    overlap.sourceId === source.id,
                );

                return (
                  <View key={source.id} testID={detailTestIds.source(entityId)}>
                    <View style={styles.sourceRow}>
                      <View style={styles.sourceText}>
                        <Text.BodyStrong value={source.name} />
                        <Text.Caption
                          tone="secondary"
                          value={sourceMeta(source)}
                        />
                      </View>
                      <View style={styles.sourceValue}>
                        <Text.BodyStrong
                          value={formatMoney(source.counted, tag)}
                        />
                        <Text.Caption
                          tone="secondary"
                          value={
                            source.cameIn > 0
                              ? t("financial.goals.detail.source.cameIn", {
                                  amount: formatMoney(source.cameIn, tag),
                                  month: monthText(currentMonth, tag),
                                })
                              : t(
                                  "financial.goals.detail.source.noContribution",
                                  { month: monthText(currentMonth, tag) },
                                )
                          }
                        />
                      </View>
                    </View>
                    {overlaps.map((overlap) => (
                      <Callout
                        key={`${overlap.goalId ?? overlap.tripId}`}
                        testID={detailTestIds.overlap(entityId)}
                        tone="warning"
                      >
                        <Text.Caption
                          tone="warning"
                          value={t("financial.goals.overlap", {
                            name: overlap.name,
                          })}
                        />
                        <Button.Ghost
                          inline
                          label={t("financial.goals.detail.source.setCap")}
                          onPress={vm.onFocusSources}
                          testID={detailTestIds.overlapCap(entityId)}
                        />
                      </Callout>
                    ))}
                  </View>
                );
              })}
            </Card>
          </View>
          <View style={styles.side}>
            <Card>
              <View style={styles.tabs}>
                <Text.Heading
                  value={
                    vm.tab === "history"
                      ? t("financial.goals.detail.historyTitle")
                      : t("financial.goals.detail.planTitle", {
                          month: shortMonthText(goal.deadlineMonth, tag),
                        })
                  }
                />
                <ChipGroup
                  layout="scroll"
                  mode="single"
                  onChange={vm.onTab}
                  options={[
                    {
                      label: t("financial.goals.detail.tab.history"),
                      testID: detailTestIds.tab("history"),
                      value: "history",
                    },
                    {
                      label: t("financial.goals.detail.tab.plan"),
                      testID: detailTestIds.tab("plan"),
                      value: "plan",
                    },
                  ]}
                  value={vm.tab}
                />
              </View>
              {vm.tab === "history" ? (
                <View testID={detailTestIds.history}>
                  <View style={styles.legend}>
                    <Text.Caption
                      tone="secondary"
                      value={`▮ ${t("financial.goals.detail.legendSaved")}`}
                    />
                    <Text.Caption
                      tone="secondary"
                      value={`| ${t("financial.goals.detail.legendNeeded")}`}
                    />
                  </View>
                  {(vm.detail?.months ?? []).length === 0 ? (
                    <Text.Caption
                      tone="secondary"
                      value={t("financial.goals.detail.historyEmpty")}
                    />
                  ) : null}
                  {(vm.detail?.months ?? []).map((entry) => {
                    const met = entry.cameIn >= entry.needed;

                    return (
                      <View key={entry.month} style={styles.historyRow}>
                        <View style={styles.historyRowText}>
                          <Text.BodyStrong
                            value={shortMonthText(entry.month, tag)}
                          />
                          <Text.Caption
                            tone={met ? "income" : "expense"}
                            value={t("financial.goals.detail.historyValue", {
                              needed: formatMoney(entry.needed, tag),
                              saved: formatMoney(entry.cameIn, tag),
                            })}
                          />
                        </View>
                        <ProgressBar
                          accessibilityLabel={t(
                            "financial.goals.detail.historyValue",
                            {
                              needed: formatMoney(entry.needed, tag),
                              saved: formatMoney(entry.cameIn, tag),
                            },
                          )}
                          markAt={entry.needed / maxBar}
                          progress={entry.cameIn / maxBar}
                          tone={met ? "accent" : "expense"}
                        />
                      </View>
                    );
                  })}
                </View>
              ) : (
                <View testID={detailTestIds.plan}>
                  <Text.Caption
                    tone="secondary"
                    value={t("financial.goals.detail.planNote")}
                  />
                  <View style={styles.planRow}>
                    {(["month", "save", "end"] as const).map((column) => (
                      <View key={column} style={styles.planCell}>
                        <Text.Caption
                          tone="secondary"
                          value={t(`financial.goals.detail.cols.${column}`)}
                        />
                      </View>
                    ))}
                  </View>
                  {(vm.detail?.plan ?? []).map((row) => (
                    <View key={row.month} style={styles.planRow}>
                      <View style={styles.planCell}>
                        <Text.Caption value={shortMonthText(row.month, tag)} />
                      </View>
                      <View style={styles.planCell}>
                        <Text.BodyStrong value={formatMoney(row.amount, tag)} />
                      </View>
                      <View style={styles.planCell}>
                        <Text.Caption
                          value={formatMoney(row.savedAfter, tag)}
                        />
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </Card>
          </View>
        </View>
      </ScrollView>
      <ConfirmDialog
        cancelLabel={t("common.actions.cancel")}
        closeLabel={t("common.actions.close")}
        confirmLabel={t("common.actions.delete")}
        message={t("financial.goals.detail.deleteMessage")}
        onCancel={vm.onCloseDelete}
        onConfirm={vm.onConfirmDelete}
        testID={detailTestIds.confirmDelete}
        title={t("financial.goals.detail.deleteTitle")}
        visible={vm.isDeleteOpen}
      />
    </View>
  );
}

export default Wide;

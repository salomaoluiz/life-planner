import { View } from "react-native";

import {
  Badge,
  BottomSheet,
  Button,
  Callout,
  Card,
  ConfirmDialog,
  ErrorState,
  FormColumns,
  StockHistoryRow,
  Text,
  WeekBars,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import { TranslationKeys } from "@presentation/i18n/types";

import DeleteRoutinesBox from "./components/DeleteRoutinesBox";
import RoutineTasksCard from "./components/RoutineTasksCard";
import { useStockItemDetailsViewModel } from "./hooks";
import { Props } from "./hooks/useStockItemDetailsViewModel";
import { routineTaskRows } from "./models/routineTaskRows";
import {
  BrandName,
  DaysText,
  DetailsTile,
  HistoryRow,
  QuantityText,
} from "./models/StockItemDetailsUIModel";
import useStyles from "./styles";
import stockItemDetailsTestIds from "./testIds";

// A lot that will expire before it is used is tinted (spec 123 FR 24); the text says it too ("sobra ~1 un").
function LotTint(props: { children: React.ReactNode; tinted: boolean }) {
  return props.tinted ? (
    <Callout tone="expense">{props.children}</Callout>
  ) : (
    <>{props.children}</>
  );
}

function StockItemDetails(props: Props) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const vm = useStockItemDetailsViewModel(props);
  const { model } = vm;

  function quantityText(quantity: QuantityText) {
    return `${quantity.text} ${t(quantity.unitKey)}`;
  }

  function tileValue(tile: DetailsTile) {
    if ("quantities" in tile.value) {
      return tile.value.quantities.map(quantityText).join(" · ");
    }

    return t(tile.value.key as TranslationKeys, tile.value.params);
  }

  function daysLabel(days: DaysText) {
    return t(days.key, days.params);
  }

  // Spec 123 FR 19: weekly use, when it reaches the minimum, when it runs out, the 12-week chart and the forecast row.
  function renderForecast() {
    const forecast = model?.forecast;

    if (!model || !forecast) {
      return null;
    }

    if (forecast.kind !== "ok") {
      return (
        <Card testID={stockItemDetailsTestIds.forecast}>
          <Text.Heading value={t("stock.forecast.title")} />
          <Text.Caption
            value={t(
              forecast.kind === "insufficient"
                ? "stock.forecast.insufficient"
                : "stock.forecast.noConsumption",
            )}
          />
        </Card>
      );
    }

    return (
      <Card testID={stockItemDetailsTestIds.forecast}>
        <Text.Heading value={t("stock.forecast.title")} />
        {forecast.scheduled ? (
          <Text.Caption value={t("stock.forecast.scheduled")} />
        ) : null}
        <View style={styles.figures}>
          <View style={styles.figure}>
            <Text.Caption value={t("stock.forecast.tileAverage")} />
            <Text.Heading
              value={t("stock.forecast.perWeek", {
                quantity: quantityText(forecast.weekly),
              })}
            />
            <Text.Caption
              value={t("stock.forecast.perDay", {
                quantity: quantityText(forecast.perDay),
              })}
            />
          </View>
          <View style={styles.figure}>
            <Text.Caption
              value={
                forecast.min.limit
                  ? t("stock.forecast.reachesMin", {
                      min: quantityText(forecast.min.limit),
                    })
                  : t("stock.forecast.reachesMinNoMin")
              }
            />
            <Text.Heading value={daysLabel(forecast.min.days)} />
            <Text.Caption
              value={t("stock.forecast.onDate", { date: forecast.min.date })}
            />
          </View>
          <View style={styles.figure}>
            <Text.Caption value={t("stock.forecast.runsOut")} />
            <Text.Heading value={daysLabel(forecast.empty.days)} />
            <Text.Caption
              value={t("stock.forecast.onDate", { date: forecast.empty.date })}
            />
          </View>
        </View>
        {vm.chart ? (
          <View style={styles.row}>
            <Text.Caption value={t("stock.forecast.chartTitle")} />
            <WeekBars
              accessibilityLabel={t("stock.forecast.chartLabel", {
                values: vm.chart.values,
              })}
              bars={vm.chart.bars}
              testID={stockItemDetailsTestIds.chart}
            />
            <Text.Caption value={t("stock.forecast.chartHint")} />
          </View>
        ) : null}
        {model.forecastRow ? (
          <Callout testID={stockItemDetailsTestIds.forecastRow} tone="warning">
            <Text.BodyStrong
              value={t("stock.forecast.onList", {
                list: model.forecastRow.list,
                quantity: quantityText(model.forecastRow.quantity),
              })}
            />
            <Button.Secondary
              label={t("stock.forecast.viewList")}
              onPress={vm.onViewList}
              testID={stockItemDetailsTestIds.forecastViewList}
            />
          </Callout>
        ) : null}
      </Card>
    );
  }

  // Spec 123 FR 24: "Vai vencer antes de acabar" (role alert) with "Ver lote" and "Dispensar aviso".
  function renderLeftover() {
    const leftover = model?.leftover;

    if (!leftover) {
      return null;
    }

    return (
      <Callout
        role="alert"
        testID={stockItemDetailsTestIds.leftover}
        tone="expense"
      >
        <Text.BodyStrong value={t("stock.leftover.title")} />
        <Text.Body
          value={t("stock.leftover.body", {
            date: leftover.date,
            left: quantityText(leftover.left),
            quantity: quantityText(leftover.lotQuantity),
          })}
        />
        <View style={styles.actions}>
          <Button.Secondary
            label={t("stock.leftover.viewLot")}
            onPress={() => vm.onViewLot(leftover.lotId)}
            testID={stockItemDetailsTestIds.viewLotButton}
          />
          <Button.Secondary
            label={t("stock.leftover.dismiss")}
            loading={vm.isDismissing}
            onPress={() => vm.onDismissLeftover(leftover.lotId)}
            testID={stockItemDetailsTestIds.dismissButton}
          />
        </View>
      </Callout>
    );
  }

  // Spec 123 FR 32: the 90-day waste line and the link to the Waste screen.
  function renderWaste() {
    const waste = model?.waste;

    if (!waste) {
      return null;
    }

    return (
      <Card testID={stockItemDetailsTestIds.waste}>
        <Text.Heading value={t("stock.waste.title")} />
        <View style={styles.inline}>
          <Text.Body value={t("stock.waste.last90")} />
          <Text.BodyStrong
            value={[quantityText(waste.quantity), ...waste.values].join(" · ")}
          />
        </View>
        <Text.Caption
          value={t("stock.waste.last90Detail", {
            count: waste.count,
            reason: t(waste.reasonKey),
          })}
        />
        <Button.Secondary
          label={t("stock.waste.seeAll")}
          onPress={vm.onOpenWaste}
          testID={stockItemDetailsTestIds.wasteLink}
        />
      </Card>
    );
  }

  function brandText(brand: BrandName) {
    return brand.defaultName ? t("stock.brands.defaultName") : brand.text;
  }

  // Spec 133 FR 26: one card per brand (label, cheapest badge, stock, last purchase, price per market, codes, chart).
  function renderBrands() {
    if (!model?.showsBrands) {
      return null;
    }

    return (
      <View style={styles.row} testID={stockItemDetailsTestIds.brands}>
        <View style={styles.inline}>
          <Text.Heading value={t("stock.brands.title")} />
          <Button.Secondary
            label={t("stock.brands.newBrand")}
            onPress={vm.onNewBrand}
            testID={stockItemDetailsTestIds.brandNew}
          />
        </View>
        <Text.Caption value={t("stock.brands.hint")} />
        {vm.brandCards.map((card) => (
          <Card
            key={card.id}
            testID={`${stockItemDetailsTestIds.brandCard}-${card.id}`}
          >
            <View style={styles.inline}>
              <Text.BodyStrong value={brandText(card.name)} />
              {card.cheapest ? (
                <Badge label={t("stock.brands.cheapest")} tone="income" />
              ) : null}
              {card.archived ? (
                <Badge label={t("stock.brands.archived")} tone="neutral" />
              ) : null}
            </View>
            <Text.Caption
              value={[
                t("stock.brands.inStock", {
                  quantity: quantityText(card.quantity),
                }),
                card.lastPurchase
                  ? t("stock.brands.lastPurchase", { date: card.lastPurchase })
                  : undefined,
              ]
                .filter(Boolean)
                .join(" · ")}
            />
            <Text.Body
              value={
                card.prices.length
                  ? card.prices
                      .map((entry) =>
                        t("stock.brands.priceAt", {
                          market: entry.market,
                          price: entry.price,
                        }),
                      )
                      .join(" · ")
                  : t("stock.brands.noPrice")
              }
            />
            {card.barcodes.length ? (
              <Text.Caption
                value={t("stock.brands.barcodes", {
                  codes: card.barcodes.join(", "),
                })}
              />
            ) : null}
            {card.chart ? (
              <WeekBars
                accessibilityLabel={t("stock.brands.chartLabel", {
                  brand: brandText(card.name),
                  first: card.chart.first,
                  last: card.chart.last,
                  lowest: card.chart.lowest,
                })}
                bars={card.chart.bars}
              />
            ) : null}
            <View style={styles.actions}>
              <Button.Secondary
                label={t("stock.brands.edit")}
                onPress={() => vm.onEditBrand(card.id)}
                testID={stockItemDetailsTestIds.brandEdit}
              />
              <Button.Secondary
                disabled={vm.isBrandBusy}
                label={t(
                  card.archived
                    ? "stock.brands.reactivate"
                    : "stock.brands.archive",
                )}
                onPress={() => vm.onArchiveBrand(card.id, !card.archived)}
                testID={stockItemDetailsTestIds.brandArchive}
              />
              <Button.Secondary
                disabled={vm.isBrandBusy}
                label={t("stock.brands.split")}
                onPress={() => vm.onSplitPress(card.id)}
                testID={stockItemDetailsTestIds.brandSplit}
              />
            </View>
          </Card>
        ))}
        <Button.Secondary
          label={t("stock.brands.merge")}
          onPress={vm.onMerge}
          testID={stockItemDetailsTestIds.brandMerge}
        />
      </View>
    );
  }

  // Spec 186 FR 22: "Used in routines" above the history (nothing when no task takes the item out).
  function renderRoutineTasks() {
    if (!model || model.routineTaskCount === 0) {
      return null;
    }

    const forecast = model.routineForecast;

    return (
      <RoutineTasksCard
        note={
          forecast
            ? t("stock.routines.forecastShort", {
                date: forecast.date,
                days: forecast.days,
              })
            : ""
        }
        onOpen={vm.onOpenRoutineTask}
        rows={routineTaskRows(model.routineTasks, t, languageTag)}
      />
    );
  }

  function nextLotLine() {
    const next = model?.nextLotText;

    if (!next) {
      return null;
    }

    const brand = brandText(next.brand);
    const keys = {
      expires: "stock.brands.useFirstExpires",
      open: "stock.brands.useFirstOpen",
      plain: "stock.brands.useFirst",
    } as const;

    return (
      <Text.Caption
        testID={stockItemDetailsTestIds.nextLot}
        value={t(keys[next.kind], { brand, date: next.date })}
      />
    );
  }

  function renderLots() {
    if (!model) {
      return null;
    }

    if (model.lots.length === 0) {
      return <Text.Caption value={t("stock.lots.empty")} />;
    }

    return model.lots.map((lot) => (
      <Card
        key={lot.id}
        testID={
          lot.leftover || vm.highlightedLotId === lot.id
            ? stockItemDetailsTestIds.leftoverLot
            : stockItemDetailsTestIds.lot
        }
      >
        <LotTint tinted={!!lot.leftover || vm.highlightedLotId === lot.id}>
          <View style={styles.lotRow}>
            <View style={styles.lotInfo}>
              <View style={styles.inline}>
                <Text.BodyStrong value={quantityText(lot.quantity)} />
                {lot.brand ? (
                  <Badge label={brandText(lot.brand)} tone="accent" />
                ) : null}
                {lot.badges.map((badge) => (
                  <Badge
                    key={badge.labelKey}
                    label={t(badge.labelKey, badge.params)}
                    tone={badge.tone}
                  />
                ))}
              </View>
              <Text.Caption
                value={[
                  t(lot.subtitle.key, lot.subtitle.params),
                  lot.leftover
                    ? t("stock.leftover.lotLeft", {
                        quantity: quantityText(lot.leftover),
                      })
                    : undefined,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              />
            </View>
            {lot.price ? (
              <Text.Caption
                value={t("stock.lots.pricePerUnit", {
                  price: lot.price.text,
                  unit: t(lot.price.unitKey),
                })}
              />
            ) : null}
            {lot.canDiscard ? (
              <Button.Destructive
                label={t("stock.lots.discard")}
                onPress={() => vm.onDiscard(lot.id)}
                testID={stockItemDetailsTestIds.discardButton}
              />
            ) : null}
          </View>
        </LotTint>
      </Card>
    ));
  }

  function renderHistory() {
    if (vm.isHistoryLoading) {
      return <Skeleton.ListItem />;
    }

    if (vm.history.length === 0) {
      return <Text.Caption value={t("stock.history.empty")} />;
    }

    return vm.history.map((row) => {
      if (row.routine) {
        return renderRoutineMovement(row, row.routine);
      }

      return (
        <View
          key={row.id}
          style={styles.historyRow}
          testID={stockItemDetailsTestIds.historyRow}
        >
          <Text.Caption value={row.createdAt} />
          <View style={styles.historyInfo}>
            <Text.BodyStrong value={t(row.titleKey)} />
            <Text.Caption
              value={[
                row.brand ? brandText(row.brand) : undefined,
                row.reasonKey ? t(row.reasonKey) : undefined,
                row.user ?? t("stock.history.formerMember"),
              ]
                .filter(Boolean)
                .join(" · ")}
            />
          </View>
          <Text.Body
            tone={row.isPositive ? "income" : "primary"}
            value={`${row.quantity.sign} ${quantityText(row.quantity)}`.trim()}
          />
        </View>
      );
    });
  }

  // Spec 186 FR 22: a movement a routine task made: the sign tile on the routine tint, "Routine: <task>, done by <name>" (or
  // "Routine (deleted)") and "Open task" (not for a deleted one).
  function renderRoutineMovement(
    row: HistoryRow,
    routine: NonNullable<HistoryRow["routine"]>,
  ) {
    const link = routine.deleted
      ? {}
      : {
          actionLabel: t("stock.routines.open"),
          actionTestID: stockItemDetailsTestIds.routineOpen(row.id),
          onAction: () => vm.onOpenMovementTask(routine),
        };

    return (
      <StockHistoryRow
        {...link}
        key={row.id}
        meta={`${t("stock.routines.consumption")} · ${row.createdAt}`}
        quantity={`${row.quantity.sign}${quantityText(row.quantity)}`}
        sign="−"
        testID={stockItemDetailsTestIds.historyRoutine(row.id)}
        title={
          routine.deleted
            ? t("stock.routines.historyDeleted")
            : t("stock.routines.historyLine", {
                name: routine.doneByName ?? t("stock.history.formerMember"),
                task: routine.taskName,
              })
        }
        tone="routine"
      />
    );
  }

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      footer={
        <Button.Destructive
          fullWidth
          label={t("stock.details.delete")}
          onPress={vm.onDeletePress}
          size="lg"
          testID={stockItemDetailsTestIds.deleteButton}
        />
      }
      onClose={props.onClose}
      size="form"
      subtitle={
        model?.showsBrands
          ? [
              t(pluralKey("stock.brands.count", model.brandCount), {
                count: model.brandCount,
              }),
              model.headerLine,
            ]
              .filter(Boolean)
              .join(" · ")
          : model?.headerLine
      }
      testID={stockItemDetailsTestIds.sheet}
      title={props.item.description}
      visible={vm.isFocused}
    >
      {vm.isLoading ? <Skeleton.ListItem /> : null}
      {vm.loadErrorKey ? (
        <ErrorState
          message={t(vm.loadErrorKey)}
          onRetry={vm.onRetry}
          retryLabel={t("common.actions.tryAgain")}
        />
      ) : null}
      {model ? (
        <View style={styles.content}>
          <View style={styles.actions}>
            <Button.Secondary
              label={t("stock.details.edit")}
              onPress={vm.onEdit}
              testID={stockItemDetailsTestIds.editButton}
            />
            {model.showsBrands ? null : (
              <Button.Secondary
                label={t("stock.brands.newBrand")}
                onPress={vm.onNewBrand}
                testID={stockItemDetailsTestIds.brandNew}
              />
            )}
            {vm.canAddToList ? (
              <Button.Secondary
                label={t("stock.lists.addToList")}
                onPress={vm.onAddToList}
                testID={stockItemDetailsTestIds.addToListButton}
              />
            ) : null}
            <Button.Secondary
              label={t("stock.details.open")}
              onPress={vm.onOpen}
              testID={stockItemDetailsTestIds.openButton}
            />
            <Button.Secondary
              label={t("stock.details.consume")}
              onPress={vm.onConsume}
              testID={stockItemDetailsTestIds.consumeButton}
            />
            <Button.Primary
              label={t("stock.details.entry")}
              onPress={vm.onEntry}
              testID={stockItemDetailsTestIds.entryButton}
            />
          </View>
          {nextLotLine()}
          <View style={styles.tiles}>
            {model.tiles.map((tile) => (
              <Card
                key={tile.key}
                testID={`${stockItemDetailsTestIds.tile}-${tile.key}`}
              >
                <Text.Caption value={t(tile.labelKey)} />
                <Text.Heading value={tileValue(tile)} />
              </Card>
            ))}
          </View>
          {model.restock ? (
            <Badge
              label={t("stock.details.restock", {
                quantity: quantityText(model.restock),
              })}
              tone="accent"
            />
          ) : null}
          {renderForecast()}
          {renderLeftover()}
          <FormColumns
            left={
              <>
                <Text.Heading value={t("stock.lots.title")} />
                <Text.Caption value={t("stock.lots.hint")} />
                {renderLots()}
                {renderWaste()}
              </>
            }
            right={
              <>
                {renderBrands()}
                {renderRoutineTasks()}
                <Text.Heading value={t("stock.history.title")} />
                <Text.Caption value={t("stock.history.hint")} />
                {renderHistory()}
                {vm.hasMore ? (
                  <Button.Secondary
                    label={t("stock.history.loadMore")}
                    loading={vm.isLoadingMore}
                    onPress={vm.onLoadMore}
                    testID={stockItemDetailsTestIds.loadMore}
                  />
                ) : null}
              </>
            }
            testID={stockItemDetailsTestIds.columns}
          />
        </View>
      ) : null}
      {vm.errorKey ? (
        <ErrorState
          message={t(vm.errorKey)}
          onRetry={vm.onConfirmDelete}
          retryLabel={t("common.actions.tryAgain")}
        />
      ) : null}
      <ConfirmDialog
        cancelLabel={t("common.actions.cancel")}
        closeLabel={t("common.actions.close")}
        confirmLabel={t("stock.splitBrand.confirm")}
        loading={vm.isBrandBusy}
        message={t("stock.splitBrand.message", {
          brand: vm.splitBrand ? brandText(vm.splitBrand.name) : "",
        })}
        onCancel={vm.onCancelSplit}
        onConfirm={vm.onConfirmSplit}
        testID={stockItemDetailsTestIds.brandSplitDialog}
        title={t("stock.splitBrand.title", {
          brand: vm.splitBrand ? brandText(vm.splitBrand.name) : "",
        })}
        visible={!!vm.splitBrand}
      />
      <ConfirmDialog
        cancelLabel={t("common.actions.cancel")}
        closeLabel={t("common.actions.close")}
        confirmLabel={t("stock.details.delete")}
        extra={
          <DeleteRoutinesBox
            count={model?.routineTaskCount ?? 0}
            item={props.item.description}
            names={model?.routineTasks.map((task) => task.taskName) ?? []}
          />
        }
        loading={vm.isDeleting}
        message={t("stock.details.deleteMessage")}
        onCancel={vm.onCancelDelete}
        onConfirm={vm.onConfirmDelete}
        testID={stockItemDetailsTestIds.deleteDialog}
        title={t("stock.details.deleteTitle", { name: props.item.description })}
        visible={vm.isConfirmOpen}
      />
    </BottomSheet>
  );
}

export default StockItemDetails;

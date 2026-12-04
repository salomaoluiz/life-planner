import { Pressable, View } from "react-native";

import {
  AdaptiveViewProps,
  Badge,
  BottomSheet,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Icon,
  IconButton,
  ListItem,
  MetricBlock,
  Screen,
  Section,
  StatusBanner,
  Text,
  Toast,
  useDensity,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useKitTheme } from "@components/utils/useKitTheme";
import { InvestmentOperationType } from "@domain/entities/investment/enums";
import {
  InvestmentAssetDetail,
  InvestmentOperation,
} from "@domain/entities/investment/InvestmentEntities";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import { INVESTMENT_MAX_WIDTH } from "@screens/Investment/constants";
import EventBanner from "@screens/Investment/Events/components/EventBanner";
import EventSuggestionsSection from "@screens/Investment/Events/components/EventSuggestionsSection";
import {
  isEventOperation,
  isFractionSale,
  pendingFractionTotal,
} from "@screens/Investment/Events/models/eventInfo";
import { labelOf } from "@screens/Investment/models/assetList";
import {
  formatDay,
  formatMoney,
  formatPercent,
  formatQuantity,
  formatResult,
  formatUnitPrice,
  resultTone,
} from "@screens/Investment/models/format";
import investmentTestIds from "@screens/Investment/testIds";

import ConversionRow from "../components/ConversionRow";
import EventRow from "../components/EventRow";
import FixedIncomeSection, {
  FixedIncomeActions,
  FixedIncomeChips,
} from "../components/FixedIncomeSection";
import IncomeSection from "../components/IncomeSection";
import MatrixSection from "../components/MatrixSection";
import {
  ChartPanel,
  PriceBlock,
  QuotePanel,
  RefreshButton,
} from "../components/QuoteSection";
import ReviewsSection from "../components/ReviewsSection";
import { InvestmentDetailVM } from "../hooks";
import { isConversionOperation } from "../models/conversionModel";
import useStyles from "../styles";

const ids = investmentTestIds.detail;

// Spec 112 section 8: the banners of a converted origin ("Convertido em …") and of a destination ("Veio de …").
function ConversionBanners({
  asset,
  vm,
}: {
  asset: InvestmentAssetDetail;
  vm: InvestmentDetailVM;
}) {
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const out = asset.operations.find(
    (operation) => operation.type === InvestmentOperationType.CONVERSION_OUT,
  );

  return (
    <>
      {asset.convertedTo ? (
        <StatusBanner
          actionLabel={t("investment.conversion.open", {
            ticker: asset.convertedTo.ticker ?? "",
          })}
          icon="swap-horizontal"
          message={t("investment.conversion.convertedTo", {
            date: formatDay(asset.convertedTo.date, localeTag),
            from: out?.conversion?.ratioFrom ?? "",
            ticker: asset.convertedTo.ticker ?? "",
            to: out?.conversion?.ratioTo ?? "",
          })}
          onAction={() => vm.onOpenAsset(asset.convertedTo!.assetId)}
          testID={investmentTestIds.conversion.bannerTo}
        />
      ) : null}
      {(asset.convertedFrom ?? []).map((link) => (
        <StatusBanner
          actionLabel={t("investment.conversion.open", {
            ticker: link.ticker ?? "",
          })}
          icon="swap-horizontal"
          key={link.conversionId}
          message={t("investment.conversion.cameFrom", {
            date: formatDay(link.date, localeTag),
            ticker: link.ticker ?? "",
          })}
          onAction={() => vm.onOpenAsset(link.assetId)}
          testID={`${investmentTestIds.conversion.bannerFrom}-${link.conversionId}`}
        />
      ))}
    </>
  );
}

// Spec 112 FR 20 (artboard "Apagar conversão"): what else is deleted and the positions after.
function ConversionDeleteDialog({ vm }: { vm: InvestmentDetailVM }) {
  const { t } = useTranslation();
  const remove = vm.conversionDelete;
  const ids = investmentTestIds.conversion;
  const lines = [
    ...(remove.also.length > 0 ? [t("investment.conversion.deleteAlso")] : []),
    ...remove.also.map((line) => `• ${t(line.key, line.params)}`),
    t("investment.conversion.deleteAfter"),
    ...remove.after.map((line) => `• ${t(line.key, line.params)}`),
  ];

  return (
    <ConfirmDialog
      cancelLabel={t("investment.form.cancel")}
      closeLabel={t("common.actions.close")}
      confirmLabel={t("investment.conversion.deleteConfirm")}
      loading={remove.isSaving}
      message={[t("investment.conversion.deleteBody"), "", ...lines].join("\n")}
      onCancel={vm.onConversionDeleteCancel}
      onConfirm={vm.onConversionDeleteConfirm}
      testID={ids.deleteDialog}
      title={t("investment.conversion.deleteTitle", {
        from: remove.fromTicker,
        to: remove.toTicker,
      })}
      visible={remove.isOpen}
    />
  );
}

// Spec 112 section 8: the row menu of a conversion; edit and delete are disabled with their reason while locked.
function ConversionMenu({ vm }: { vm: InvestmentDetailVM }) {
  const { t } = useTranslation();
  const { sizes } = useKitTheme();
  const menu = vm.conversionMenu;
  const ids = investmentTestIds.conversion;
  const lockedText =
    menu.locked && menu.lockedHint
      ? t("investment.conversion.locked", menu.lockedHint)
      : undefined;

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      onClose={vm.onConversionMenuClose}
      title={t("investment.conversion.menuLabel")}
      visible={menu.isOpen}
    >
      <ListItem
        inset
        leading={<Icon name="pencil-outline" size={sizes.iconMd} />}
        onPress={menu.locked ? undefined : vm.onConversionEdit}
        subtitle={lockedText}
        testID={ids.edit}
        title={t("investment.conversion.edit")}
      />
      {menu.canSellFraction ? (
        <ListItem
          inset
          leading={<Icon name="cash-plus" size={sizes.iconMd} />}
          onPress={vm.onConversionSellFraction}
          testID={ids.sellFraction}
          title={t("investment.fraction.sell", { quantity: "" }).trim()}
        />
      ) : null}
      <ListItem
        inset
        leading={<Icon name="delete-outline" size={sizes.iconMd} />}
        onPress={menu.locked ? undefined : vm.onConversionDeleteOpen}
        subtitle={lockedText}
        testID={ids.remove}
        title={t("investment.conversion.delete")}
      />
    </BottomSheet>
  );
}

function Header({
  asset,
  compact,
  vm,
}: {
  asset: InvestmentAssetDetail;
  compact: boolean;
  vm: InvestmentDetailVM;
}) {
  const { styles } = useStyles(compact);
  const { t } = useTranslation();

  return (
    <View style={styles.header}>
      <View style={styles.panel}>
        <View style={styles.titleRow}>
          <Text.Title value={labelOf(asset)} />
          {asset.ticker ? (
            <Text.Body tone="secondary" value={asset.name} />
          ) : null}
        </View>
        <View style={styles.chips}>
          <Badge label={t(`investment.class.${asset.assetClass}`)} />
          {asset.fixedIncome ? (
            <FixedIncomeChips fixedIncome={asset.fixedIncome} />
          ) : null}
          <Badge label={vm.ownerLabel || t("financial.common.personal")} />
          <Badge label={asset.currency} />
        </View>
      </View>
      {vm.readOnly ? null : (
        <View style={styles.actions}>
          {asset.fixedIncome ? <FixedIncomeActions vm={vm} /> : null}
          {vm.archived || asset.fixedIncome ? null : (
            <>
              {asset.quote ? <RefreshButton vm={vm} /> : null}
              <Button.Secondary
                label={t("investment.asset.updateValue")}
                onPress={vm.onUpdateValue}
                testID={ids.updateValue}
              />
              <Button.Primary
                label={`+ ${t("investment.operation.add")}`}
                onPress={vm.onAddOperation}
                testID={ids.addOperation}
              />
            </>
          )}
          <IconButton
            accessibilityLabel={t("investment.asset.moreActions")}
            name="dots-horizontal"
            onPress={vm.onMenuOpen}
            testID={ids.actionsMenu}
            variant="raised"
          />
        </View>
      )}
    </View>
  );
}

function OperationRow({
  asset,
  operation,
  vm,
}: {
  asset: InvestmentAssetDetail;
  operation: InvestmentOperation;
  vm: InvestmentDetailVM;
}) {
  const compact = useDensity().density === "compact";
  const { styles } = useStyles(compact);
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const { colors, sizes } = useKitTheme();
  const sell = operation.type === InvestmentOperationType.SELL;
  const fraction = isFractionSale(operation);
  function money(cents: number) {
    return formatMoney(cents, asset.currency, localeTag);
  }
  const account = operation.accountId
    ? (vm.accountNames.get(operation.accountId) ?? "—")
    : "—";
  const result =
    operation.realizedResult === null
      ? "—"
      : formatResult(operation.realizedResult, asset.currency, localeTag);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => vm.onOperationPress(operation.id)}
      testID={`${ids.operationRow}-${operation.id}`}
    >
      <View style={styles.opRow}>
        <View style={styles.opCell}>
          <Text.BodyStrong
            tone={sell ? "warning" : "accent"}
            value={
              fraction
                ? t("investment.fraction.rowType")
                : t(`investment.operation.${operation.type}`)
            }
          />
          <Text.Caption
            tone="secondary"
            value={formatDay(operation.date, localeTag)}
          />
        </View>
        <View style={styles.opCell}>
          <Text.Body
            tabular
            value={`${formatQuantity(operation.quantity, localeTag)} × ${formatUnitPrice(operation.unitPrice, asset.currency, localeTag)}`}
          />
          <Text.Caption
            tone="secondary"
            value={`${t("investment.operation.fees")} ${money(operation.feesTotal)}${compact ? "" : ` · ${account}`}`}
          />
        </View>
        <View style={styles.opCellRight}>
          <Text.BodyStrong tabular value={money(operation.total)} />
          <Text.Caption
            tabular
            tone={resultTone(operation.realizedResult)}
            value={result}
          />
        </View>
        <Icon
          color={
            operation.transactionId ? colors.accentText : colors.textSecondary
          }
          name={operation.transactionId ? "link-variant" : "link-variant-off"}
          size={sizes.iconMd}
        />
      </View>
    </Pressable>
  );
}

function Operations({
  asset,
  vm,
}: {
  asset: InvestmentAssetDetail;
  vm: InvestmentDetailVM;
}) {
  const { t } = useTranslation();
  const compact = useDensity().density === "compact";

  function renderOperation(operation: InvestmentOperation) {
    if (isConversionOperation(operation)) {
      return (
        <ConversionRow
          asset={asset}
          compact={compact}
          key={operation.id}
          operation={operation}
          vm={vm}
        />
      );
    }
    if (isEventOperation(operation)) {
      return (
        <EventRow
          asset={asset}
          compact={compact}
          key={operation.id}
          operation={operation}
          vm={vm}
        />
      );
    }

    return (
      <OperationRow
        asset={asset}
        key={operation.id}
        operation={operation}
        vm={vm}
      />
    );
  }

  return (
    <Section title={t("investment.detail.operations")}>
      {asset.operations.length === 0 ? (
        <EmptyState
          icon="swap-horizontal"
          message={t("investment.detail.operationsEmpty")}
          title={t("investment.detail.operations")}
        />
      ) : (
        <Card padding="sm">
          {asset.operations.map((operation) => renderOperation(operation))}
        </Card>
      )}
    </Section>
  );
}

function Summary({
  asset,
  compact,
  sells,
}: {
  asset: InvestmentAssetDetail;
  compact: boolean;
  sells: number;
}) {
  const { styles } = useStyles(compact);
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const { position } = asset;
  function money(cents: number) {
    return formatMoney(cents, asset.currency, localeTag);
  }
  const pendingTotal = pendingFractionTotal(position.pendingFractions);
  const pendingCount = Number(pendingTotal) === 1 ? 1 : 2;
  const fractionOwner =
    position.pendingFractions.length === 1
      ? asset.operations.find(
          (operation) => operation.id === position.pendingFractions[0].eventId,
        )
      : undefined;
  const fractionCaption = fractionOwner
    ? t("investment.fraction.pendingFrom", {
        date: formatDay(fractionOwner.date, localeTag),
        type: t(`investment.operation.${fractionOwner.type}`).toLowerCase(),
      })
    : undefined;
  const noValue = t("investment.position.noValue");
  const current =
    position.currentValue === null ? noValue : money(position.currentValue);
  const open =
    position.openResult === null
      ? noValue
      : formatResult(position.openResult, asset.currency, localeTag);
  const percent =
    position.openResultPercent === null
      ? undefined
      : formatPercent(position.openResultPercent, localeTag);
  const basis =
    position.currentUnitPrice && position.currentValueDate
      ? t("investment.position.currentValueBasis", {
          date: formatDay(position.currentValueDate, localeTag),
          price: formatUnitPrice(
            position.currentUnitPrice,
            asset.currency,
            localeTag,
          ),
          quantity: formatQuantity(position.quantity, localeTag),
        })
      : undefined;

  function card(
    label: string,
    value: string,
    testID: string,
    extra?: string,
    tone: "expense" | "income" | "primary" | "secondary" = "primary",
  ) {
    return (
      <View style={styles.cardWrap}>
        <MetricBlock
          label={label}
          value={
            <>
              <Text.Heading tabular testID={testID} tone={tone} value={value} />
              {extra ? (
                <Text.Caption
                  tone={tone === "primary" ? "secondary" : tone}
                  value={extra}
                />
              ) : null}
            </>
          }
        />
      </View>
    );
  }

  return (
    <View style={styles.cards}>
      {card(
        t("investment.position.quantity"),
        formatQuantity(position.quantity, localeTag),
        ids.quantity,
      )}
      {card(
        t("investment.position.averagePrice"),
        position.averagePrice
          ? formatUnitPrice(position.averagePrice, asset.currency, localeTag, 4)
          : "—",
        ids.averagePrice,
        asset.averageFxRate
          ? t("investment.result.averageFx", {
              rate: formatUnitPrice(asset.averageFxRate, "BRL", localeTag, 4),
            })
          : undefined,
      )}
      {card(t("investment.position.cost"), money(position.cost), ids.cost)}
      {card(
        t("investment.position.currentValue"),
        current,
        ids.currentValue,
        basis,
      )}
      {card(
        asset.brl
          ? t("investment.result.usd")
          : t("investment.position.openResult"),
        open,
        ids.openResult,
        percent,
        resultTone(position.openResult),
      )}
      {asset.brl
        ? card(
            t("investment.result.brl"),
            formatResult(asset.brl.result, "BRL", localeTag),
            ids.openResultBrl,
            asset.brl.resultPercent === null
              ? undefined
              : formatPercent(asset.brl.resultPercent, localeTag),
            resultTone(asset.brl.result),
          )
        : null}
      {position.pendingFractions.length > 0
        ? card(
            t("investment.fraction.pending"),
            t(pluralKey("investment.fraction.pendingQuantity", pendingCount), {
              quantity: formatQuantity(pendingTotal, localeTag),
            }),
            investmentTestIds.fraction.pendingCard,
            fractionCaption,
          )
        : null}
      {card(
        t("investment.position.realized"),
        formatResult(position.realizedResult, asset.currency, localeTag),
        ids.realized,
        sells > 0
          ? t(pluralKey("investment.detail.sells", sells), { count: sells })
          : undefined,
        resultTone(position.realizedResult),
      )}
    </View>
  );
}

function Valuations({
  asset,
  vm,
}: {
  asset: InvestmentAssetDetail;
  vm: InvestmentDetailVM;
}) {
  const { styles } = useStyles(false);
  const { t } = useTranslation();
  const localeTag = useLocaleTag();

  return (
    <Section title={t("investment.detail.valuations")}>
      <Card padding="sm">
        {asset.valuations.length === 0 ? (
          <Text.Caption
            tone="secondary"
            value={t("investment.detail.valuationsEmpty")}
          />
        ) : (
          asset.valuations.map((valuation) => (
            <View
              key={valuation.id}
              style={styles.valuationRow}
              testID={`${ids.valuationRow}-${valuation.id}`}
            >
              <Text.Body value={formatDay(valuation.date, localeTag)} />
              <Text.BodyStrong
                tabular
                value={formatUnitPrice(
                  valuation.unitPrice,
                  asset.currency,
                  localeTag,
                )}
              />
              {vm.readOnly || vm.archived ? null : (
                <IconButton
                  accessibilityLabel={t("investment.form.operation.removeFee")}
                  name="close"
                  onPress={() => vm.onDeleteValuation(valuation.id)}
                  testID={`${ids.valuationDelete}-${valuation.id}`}
                />
              )}
            </View>
          ))
        )}
      </Card>
      <Text.Caption
        tone="secondary"
        value={t("investment.detail.valuationsFootnote")}
      />
    </Section>
  );
}

function Wide({ vm }: AdaptiveViewProps<InvestmentDetailVM>) {
  const compact = useDensity().density === "compact";
  const { styles } = useStyles(compact);
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const { sizes } = useKitTheme();

  if (vm.isLoading) {
    return (
      <Screen maxWidth={INVESTMENT_MAX_WIDTH} testID={ids.screen}>
        <Skeleton.Card />
        <Skeleton.ListItem />
        <Skeleton.ListItem />
      </Screen>
    );
  }

  if (vm.isNotFound || !vm.asset) {
    return (
      <Screen maxWidth={INVESTMENT_MAX_WIDTH} testID={ids.screen}>
        <ErrorState
          message={t("investment.detail.notFound")}
          onRetry={vm.onBack}
          retryLabel={t("investment.detail.back")}
          testID={ids.notFound}
        />
      </Screen>
    );
  }

  const asset = vm.asset;

  return (
    <Screen
      maxWidth={INVESTMENT_MAX_WIDTH}
      onRefresh={vm.onRefresh}
      refreshing={vm.isRefreshing}
      scroll
      testID={ids.screen}
    >
      <View style={styles.content}>
        <Button.Ghost
          icon="arrow-left"
          inline
          label={t("investment.detail.back")}
          onPress={vm.onBack}
          testID={ids.back}
        />
        <Header asset={asset} compact={compact} vm={vm} />
        {vm.archived ? (
          <StatusBanner
            actionLabel={
              vm.readOnly ? undefined : t("investment.archive.reactivate")
            }
            icon="archive-outline"
            message={t("investment.archive.banner", {
              date: vm.archivedAt
                ? formatDay(vm.archivedAt.slice(0, 10), localeTag)
                : "",
            })}
            onAction={vm.onArchiveToggle}
            testID={ids.archiveBanner}
          />
        ) : null}
        <ConversionBanners asset={asset} vm={vm} />
        {vm.errorMessage ? (
          <Text.Caption
            tone="expense"
            value={t(vm.errorMessage.key, vm.errorMessage.params)}
          />
        ) : null}
        {asset.fixedIncome ? (
          <FixedIncomeSection
            asset={asset}
            fixedIncome={asset.fixedIncome}
            vm={vm}
          />
        ) : (
          <>
            <EventBanner asset={asset} />
            <PriceBlock asset={asset} vm={vm} />
            <Summary asset={asset} compact={compact} sells={vm.sellCount} />
            <EventSuggestionsSection asset={asset} />
            {asset.ticker ? (
              <View style={styles.sections}>
                <View style={styles.sectionMain}>
                  <ChartPanel asset={asset} vm={vm} />
                </View>
                <View style={styles.sectionSide}>
                  <QuotePanel asset={asset} vm={vm} />
                </View>
              </View>
            ) : null}
            <View style={styles.sections}>
              <View style={styles.sectionMain}>
                <Operations asset={asset} vm={vm} />
              </View>
              <View style={styles.sectionSide}>
                <Valuations asset={asset} vm={vm} />
              </View>
            </View>
          </>
        )}
        <IncomeSection accountNames={vm.accountNames} asset={asset} />
        <MatrixSection asset={asset} />
        <ReviewsSection asset={asset} />
      </View>
      <BottomSheet
        closeLabel={t("common.actions.close")}
        onClose={vm.onMenuClose}
        title={t("investment.asset.moreActions")}
        visible={vm.isMenuOpen}
      >
        <ListItem
          inset
          leading={<Icon name="pencil-outline" size={sizes.iconMd} />}
          onPress={vm.onEdit}
          testID={ids.editMenu}
          title={t("investment.asset.edit")}
        />
        {vm.canConvert ? (
          <ListItem
            inset
            leading={<Icon name="swap-horizontal" size={sizes.iconMd} />}
            onPress={vm.onConversionStart}
            testID={investmentTestIds.conversion.menu}
            title={t("investment.conversion.menu")}
          />
        ) : null}
        <ListItem
          inset
          leading={
            <Icon
              name={
                vm.archived ? "archive-arrow-up-outline" : "archive-outline"
              }
              size={sizes.iconMd}
            />
          }
          onPress={vm.onArchiveToggle}
          testID={ids.archiveMenu}
          title={
            vm.archived
              ? t("investment.archive.reactivate")
              : t("investment.asset.archive")
          }
        />
        <ListItem
          inset
          leading={<Icon name="delete-outline" size={sizes.iconMd} />}
          onPress={vm.onDeleteOpen}
          testID={ids.deleteMenu}
          title={t("investment.asset.delete")}
        />
      </BottomSheet>
      <ConversionMenu vm={vm} />
      <ConversionDeleteDialog vm={vm} />
      <BottomSheet
        closeLabel={t("common.actions.close")}
        onClose={vm.onFixedIncomeMenuClose}
        title={t("investment.fixedIncome.action.more")}
        visible={vm.fixedIncomeMenuOpen}
      >
        {(
          [
            ["adjust", vm.onAdjust, "calculator-variant-outline"],
            ["updateRate", vm.onUpdateRate, "chart-line"],
            ["contribute", vm.onContribute, "plus-circle-outline"],
          ] as const
        ).map(([action, onPress, icon]) => (
          <ListItem
            inset
            key={action}
            leading={<Icon name={icon} size={sizes.iconMd} />}
            onPress={() => {
              vm.onFixedIncomeMenuClose();
              onPress();
            }}
            testID={`${investmentTestIds.detail.fixedIncome.moreMenu}-${action}`}
            title={t(`investment.fixedIncome.action.${action}`)}
          />
        ))}
      </BottomSheet>
      <ConfirmDialog
        cancelLabel={t("investment.form.cancel")}
        closeLabel={t("common.actions.close")}
        confirmLabel={t("investment.asset.deleteConfirm")}
        loading={vm.isDeleting}
        message={`${t("investment.asset.deleteBody", {
          entries: vm.deleteSummary.entries,
          operations: vm.deleteSummary.operations,
        })}${vm.archived ? "" : ` ${t("investment.asset.keepHistory")}`}`}
        onCancel={vm.onDeleteCancel}
        onConfirm={vm.onDeleteConfirm}
        testID={ids.deleteDialog}
        title={t("investment.asset.deleteTitle", { name: labelOf(asset) })}
        visible={vm.isDeleteOpen}
      />
      <Toast
        icon="lock-outline"
        message={t("family.archived.readOnly")}
        onHide={vm.onToastHide}
        visible={vm.toastVisible}
      />
    </Screen>
  );
}

export default Wide;

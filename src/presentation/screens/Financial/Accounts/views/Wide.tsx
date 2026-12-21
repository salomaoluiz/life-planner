import { FlashList } from "@shopify/flash-list";
import { View } from "react-native";

import {
  AdaptiveViewProps,
  AmountText,
  Badge,
  Card,
  ChipGroup,
  EmptyState,
  ErrorState,
  GroupHeader,
  Icon,
  IconButton,
  IconTile,
  ListItem,
  ReadOnlyNotice,
  Text,
  Toast,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useKitTheme } from "@components/utils/useKitTheme";
import { DEFAULT_CURRENCY } from "@domain/entities/financial/Currency";
import { useTranslation } from "@presentation/i18n";
import { useBreakpoint } from "@presentation/theme";
import InboxShareLine from "@screens/Financial/components/InboxShareLine";
import { translateChoices } from "@screens/Financial/models/ownerOptions";

import ProjectedBalance from "../components/ProjectedBalance";
import { AccountsVM } from "../hooks";
import { AccountEntry, totalAmount } from "../models/accountList";
import useStyles from "../styles";
import accountsTestIds from "../testIds";

const SKELETON_ROWS = [0, 1, 2, 3, 4, 5];

function Wide({ vm }: AdaptiveViewProps<AccountsVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const { colors, sizes } = useKitTheme();
  const breakpoint = useBreakpoint();

  const toolbar = (
    <View style={styles.toolbar} testID="accounts-toolbar">
      <View style={styles.totalRow}>
        <View style={styles.totalColumn}>
          <Card testID={"accounts-total-card"}>
            <Text.Overline
              tone={"secondary"}
              value={t("financial.accounts.totalInBrl")}
            />
            <AmountText
              currency={DEFAULT_CURRENCY}
              size={"heading"}
              testID={"accounts-total"}
              {...vm.totalAmount}
            />
            <Text.Caption
              tone={"secondary"}
              value={t("financial.accounts.totalProjected")}
            />
            <AmountText
              currency={DEFAULT_CURRENCY}
              size={"body"}
              testID={accountsTestIds.totalProjected}
              {...vm.totalProjectedAmount}
            />
          </Card>
        </View>
        {vm.readOnly ? null : (
          <IconButton
            accessibilityLabel={t("financial.accounts.new")}
            name={"plus"}
            onPress={vm.onAddPress}
            testID={accountsTestIds.addButton}
          />
        )}
      </View>
      <ChipGroup
        layout={"scroll"}
        mode={"single"}
        onChange={vm.onOwnerFilterChange}
        options={translateChoices(vm.ownerChoices, t)}
        testID={accountsTestIds.ownerFilter}
        value={vm.ownerFilter}
      />
      {vm.readOnly ? (
        <ReadOnlyNotice
          message={t("family.archived.banner")}
          testID={accountsTestIds.readOnlyBanner}
        />
      ) : null}
    </View>
  );

  function renderItem({ item }: { item: AccountEntry }) {
    if (item.kind === "typeSection") {
      return (
        <GroupHeader
          testID={accountsTestIds.typeSection(item.type)}
          title={`${t(item.titleKey)} · ${item.count}`}
          trailing={
            <AmountText
              currency={DEFAULT_CURRENCY}
              size={"body"}
              testID={accountsTestIds.typeSectionSubtotal(item.type)}
              {...totalAmount(item.subtotalCents)}
            />
          }
        />
      );
    }

    if (item.kind === "otherCurrencies") {
      return (
        <View testID={accountsTestIds.otherCurrencies}>
          <GroupHeader
            title={`${t("financial.accounts.otherCurrencies")} · ${item.count}`}
            trailing={
              <View style={styles.subtotals}>
                {item.subtotals.map((subtotal) => (
                  <AmountText
                    currency={subtotal.code}
                    key={subtotal.code}
                    size={"body"}
                    testID={accountsTestIds.otherCurrenciesSubtotal(
                      subtotal.code,
                    )}
                    {...totalAmount(subtotal.cents)}
                  />
                ))}
              </View>
            }
          />
          <Text.Caption
            tone={"secondary"}
            value={t("financial.accounts.otherCurrenciesHint")}
          />
        </View>
      );
    }

    if (item.kind === "archivedToggle") {
      return (
        <ListItem
          inset
          onPress={vm.onArchivedToggle}
          testID={accountsTestIds.archivedToggle}
          title={t("financial.accounts.archived", { count: item.count })}
          trailing={
            <Icon
              name={item.expanded ? "chevron-up" : "chevron-down"}
              size={sizes.iconMd}
            />
          }
        />
      );
    }

    const { account } = item;
    let tone: "accent" | "neutral" = "accent";
    if (account.isArchived) {
      tone = "neutral";
    }

    const favorite = account.isFavorite && !account.isArchived;
    const compact = breakpoint === "compact";
    let subtitle = account.ownerName;
    if (favorite && compact) {
      subtitle = t("financial.accounts.favoriteSubtitle", {
        owner: account.ownerName,
      });
    }

    const foreign = account.currency !== DEFAULT_CURRENCY;
    const meta =
      (favorite && !compact) || foreign ? (
        <>
          {favorite && !compact ? (
            <Badge
              label={t("financial.accounts.favoriteTag")}
              testID={accountsTestIds.favoriteTag}
              tone={"warning"}
            />
          ) : null}
          {foreign ? (
            <Badge
              label={account.currency}
              testID={accountsTestIds.currencyChip}
            />
          ) : null}
        </>
      ) : undefined;

    return (
      <ListItem
        accessibilityLabel={
          favorite
            ? t("financial.accounts.favoriteA11y", { name: account.name })
            : undefined
        }
        highlight={favorite}
        inset
        leading={<IconTile name={account.icon} tone={tone} />}
        meta={meta}
        onPress={() => vm.onRowPress(account.id)}
        subtitle={subtitle}
        testID={accountsTestIds.row}
        title={account.name}
        titleTrailing={
          favorite ? (
            <Icon
              color={colors.warning}
              name={"star"}
              size={sizes.iconSm}
              testID={accountsTestIds.favoriteStar}
            />
          ) : undefined
        }
        trailing={
          <View style={styles.balanceColumn}>
            <AmountText
              currency={account.currency}
              {...account.balanceAmount}
              testID={`${accountsTestIds.row}-balance`}
            />
            {account.hasProjectedDifference && (
              <ProjectedBalance
                cents={account.projectedBalanceCents}
                currency={account.currency}
                testID={`${accountsTestIds.row}-projected`}
              />
            )}
            <InboxShareLine
              amountCents={account.inboxCents}
              count={account.inboxCount}
              currency={account.currency}
              place="account"
            />
          </View>
        }
      />
    );
  }

  if (vm.errorMessage) {
    return (
      <ErrorState
        message={vm.errorMessage}
        onRetry={vm.onRetry}
        retryLabel={t("common.actions.tryAgain")}
      />
    );
  }

  if (vm.isLoading) {
    return (
      <View style={styles.root} testID={accountsTestIds.screen}>
        {toolbar}
        {SKELETON_ROWS.map((row) => (
          <Skeleton.ListItem key={row} testID={"accounts-skeleton"} />
        ))}
      </View>
    );
  }

  return (
    <View style={styles.root} testID={accountsTestIds.screen}>
      <FlashList
        data={vm.entries}
        estimatedItemSize={64}
        getItemType={(entry) => entry.kind}
        keyExtractor={(entry) => entry.key}
        ListEmptyComponent={
          <EmptyState
            actionLabel={vm.readOnly ? undefined : t("financial.accounts.new")}
            message={t("financial.accounts.emptyMessage")}
            onAction={vm.readOnly ? undefined : vm.onAddPress}
            testID={accountsTestIds.emptyState}
            title={t("financial.accounts.emptyTitle")}
          />
        }
        ListHeaderComponent={toolbar}
        onRefresh={vm.onRefresh}
        refreshing={vm.isRefreshing}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
      />
      <Toast
        icon={"lock-outline"}
        message={t("family.archived.readOnly")}
        onHide={vm.onToastHide}
        testID={accountsTestIds.readOnlyToast}
        visible={vm.toastVisible}
      />
    </View>
  );
}

export default Wide;

import { StyleSheet, View } from "react-native";

import {
  Button,
  Card,
  CategoryTreeField,
  ErrorState,
  ReadOnlyNotice,
  SelectField,
  Switch,
  Text,
  useTreePickerLabels,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";

import { InvestmentSettingsVM } from "../hooks";
import { NO_ACCOUNT, ReinvestmentOwnerItem } from "../models/reinvestmentModel";
import settingsTestIds from "../testIds";

interface OwnerCardProps {
  item: ReinvestmentOwnerItem;
  onAccountChange: (ownerId: string, value: string) => void;
  onCategoryChange: (ownerId: string, categoryId?: string) => void;
  onCreateCategory: (ownerId: string, name: string) => void;
  onToggle: (ownerId: string, enabled: boolean) => void;
}

// Spec 165 FR 10, artboard "Investimentos > Configurações > Reinvestimento mensal": one card per owner with the
// switch on the right; the pickers and this month's preview appear when it is on.
function OwnerCard(props: OwnerCardProps) {
  const { item } = props;
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const categoryLabels = useTreePickerLabels("category", "category");
  const styles = StyleSheet.create({
    card: { flexBasis: 320, flexGrow: 1, minWidth: 280 },
    head: {
      alignItems: "center",
      flexDirection: "row",
      gap: spacing.sm,
      justifyContent: "space-between",
    },
    headText: { flex: 1, gap: spacing.xxs },
    previewText: { gap: spacing.xxs },
    stack: { gap: spacing.md },
  });
  const accountOptions = [
    {
      label: t("investment.settings.reinvestment.noAccount"),
      value: NO_ACCOUNT,
    },
    ...item.accounts.map((account) => ({
      label: account.name,
      value: account.id,
    })),
  ];

  function renderBody() {
    if (item.isLoading) {
      return null;
    }
    if (!item.enabled) {
      return (
        <Text.Caption
          tone="secondary"
          value={t("investment.settings.reinvestment.offHint")}
        />
      );
    }

    return (
      <View style={styles.stack}>
        <CategoryTreeField
          archivedLabel={t("financial.accounts.archivedLabel")}
          disabled={item.disabled}
          label={t("investment.settings.reinvestment.category")}
          labels={categoryLabels}
          mode={"single"}
          nodes={item.categoryNodes}
          onChange={(categoryId) =>
            props.onCategoryChange(item.ownerId, categoryId)
          }
          onCreate={(name) => props.onCreateCategory(item.ownerId, name)}
          placeholder={t("investment.settings.reinvestment.noCategory")}
          testID={settingsTestIds.reinvestment.category(item.ownerId)}
          value={item.categoryId ?? undefined}
        />
        {item.canCreateCategory && !item.disabled ? (
          <Button.Secondary
            label={t("investment.settings.reinvestment.createCategory")}
            onPress={() =>
              props.onCreateCategory(
                item.ownerId,
                t("investment.settings.reinvestment.defaultCategoryName"),
              )
            }
            testID={settingsTestIds.reinvestment.createCategory(item.ownerId)}
          />
        ) : null}
        <SelectField
          closeLabel={t("common.actions.close")}
          disabled={item.disabled}
          label={t("investment.settings.reinvestment.account")}
          onChange={(value) => props.onAccountChange(item.ownerId, value)}
          options={accountOptions}
          sheetTitle={t("investment.settings.reinvestment.account")}
          testID={settingsTestIds.reinvestment.account(item.ownerId)}
          value={item.accountId ?? NO_ACCOUNT}
        />
        <Card
          padding="sm"
          testID={settingsTestIds.reinvestment.preview(item.ownerId)}
          variant="raised"
        >
          <View style={styles.previewText}>
            <Text.Body
              value={t("investment.settings.reinvestment.preview", {
                amount: item.previewAmountText,
                received: item.previewReceivedText,
              })}
            />
            {item.missingFxCount > 0 ? (
              <Text.Caption
                testID={settingsTestIds.reinvestment.missingFx(item.ownerId)}
                tone="secondary"
                value={t(
                  pluralKey(
                    "investment.settings.reinvestment.missingFx",
                    item.missingFxCount,
                  ),
                  { count: item.missingFxCount },
                )}
              />
            ) : null}
          </View>
        </Card>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <Card fill testID={settingsTestIds.reinvestment.card(item.ownerId)}>
        <View style={styles.stack}>
          <View style={styles.head}>
            <View style={styles.headText}>
              <Text.BodyStrong value={item.ownerName} />
              <Text.Caption tone="secondary" value={t(item.ownerKindKey)} />
            </View>
            <Switch
              disabled={item.disabled}
              initialStatus={item.enabled}
              onToggle={(value) => props.onToggle(item.ownerId, value)}
              testID={settingsTestIds.reinvestment.switch(item.ownerId)}
            />
          </View>
          {item.readOnly ? (
            <ReadOnlyNotice
              message={t("family.archived.banner")}
              testID={settingsTestIds.reinvestment.readOnly(item.ownerId)}
            />
          ) : null}
          {renderBody()}
        </View>
      </Card>
    </View>
  );
}

function ReinvestmentCards({ vm }: { vm: InvestmentSettingsVM }) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const { reinvestment } = vm;
  const styles = StyleSheet.create({
    grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.lg },
    root: { gap: spacing.md },
    stack: { gap: spacing.xs },
  });

  function renderBody() {
    if (reinvestment.isError) {
      return (
        <ErrorState
          message={t("investment.settings.reinvestment.error")}
          onRetry={reinvestment.onRetry}
          retryLabel={t("investment.settings.retry")}
          testID={settingsTestIds.reinvestment.error}
        />
      );
    }
    if (reinvestment.isLoading) {
      return (
        <View style={styles.grid}>
          <Skeleton.Card />
          <Skeleton.Card />
        </View>
      );
    }
    if (reinvestment.owners.length === 0) {
      return null;
    }

    return (
      <View style={styles.grid}>
        {reinvestment.owners.map((item) => (
          <OwnerCard
            item={item}
            key={item.ownerId}
            onAccountChange={reinvestment.onAccountChange}
            onCategoryChange={reinvestment.onCategoryChange}
            onCreateCategory={reinvestment.onCreateCategory}
            onToggle={reinvestment.onToggle}
          />
        ))}
      </View>
    );
  }

  return (
    <View style={styles.root} testID={settingsTestIds.reinvestment.root}>
      <Card>
        <View style={styles.stack}>
          <Text.Heading value={t("investment.settings.reinvestment.title")} />
          <Text.Body
            tone="secondary"
            value={t("investment.settings.reinvestment.help")}
          />
          <Text.Caption
            tone="secondary"
            value={t("investment.settings.reinvestment.helpExtra")}
          />
        </View>
      </Card>
      {renderBody()}
    </View>
  );
}

export default ReinvestmentCards;

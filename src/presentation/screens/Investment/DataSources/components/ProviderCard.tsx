import { StyleSheet, View } from "react-native";

import { Badge, Button, Card, Text } from "@components";
import ProgressBar from "@components/ProgressBar";
import { useKitTheme } from "@components/utils/useKitTheme";
import { InvestmentDataProvider } from "@domain/entities/investment/InvestmentEntities";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";

import { DataSourcesVM } from "../hooks";
import {
  formatShortDay,
  shareMark,
  statusTone,
  usageProgress,
  usageTone,
  whenText,
} from "../models/dataSourcesModel";
import dataSourcesTestIds from "../testIds";

interface Props {
  provider: InvestmentDataProvider;
  resetsOn: string;
  vm: DataSourcesVM;
}

// One card of the artboard "Fontes de dados": name and status, the usage bar (with the job share mark) for the
// provider with a monthly limit, the last success and error, what it is used for and "Test now".
function ProviderCard({ provider, resetsOn, vm }: Props) {
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const { spacing } = useKitTheme();
  const styles = StyleSheet.create({
    fact: { flexBasis: 150, flexGrow: 1, gap: spacing.xxs },
    facts: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
    head: {
      alignItems: "center",
      flexDirection: "row",
      gap: spacing.sm,
      justifyContent: "space-between",
    },
    root: { flexBasis: 320, flexGrow: 1, flexShrink: 1, minWidth: 280 },
    stack: { gap: spacing.sm },
  });
  const name = vm.providerName(provider.provider);
  const progress = usageProgress(provider);
  const mark = shareMark(provider);
  const outcome = vm.outcomes[provider.provider];
  const date = formatShortDay(resetsOn, localeTag);
  const success = whenText(provider.lastSuccessAt, vm.now, localeTag);
  const failure = whenText(provider.lastErrorAt, vm.now, localeTag);
  const served = provider.serves
    .map((kind) =>
      t(`investment.dataSources.serves.${kind}` as TranslationKeys),
    )
    .join(", ");

  function outcomeText(): null | string {
    if (!outcome) {
      return null;
    }
    if (outcome.kind === "tooSoon") {
      return t("investment.dataSources.testTooSoon", {
        seconds: outcome.seconds,
      });
    }
    if (outcome.kind === "failed") {
      return t("investment.dataSources.testFailed", { error: "—", ms: 0 });
    }

    return outcome.result.ok
      ? t("investment.dataSources.testOk", { ms: outcome.result.latencyMs })
      : t("investment.dataSources.testFailed", {
          error: outcome.result.error ?? "—",
          ms: outcome.result.latencyMs,
        });
  }

  return (
    <View style={styles.root}>
      <Card fill testID={dataSourcesTestIds.card(provider.provider)}>
        <View style={styles.stack}>
          <View style={styles.head}>
            <Text.BodyStrong value={name} />
            <Badge
              label={t(
                `investment.dataSources.status.${provider.status}` as TranslationKeys,
                { date },
              )}
              testID={dataSourcesTestIds.status(provider.provider)}
              tone={statusTone(provider.status)}
            />
          </View>
          {progress !== null && provider.limit !== null ? (
            <View style={styles.stack}>
              <View style={styles.head}>
                <Text.Caption
                  testID={dataSourcesTestIds.usage(provider.provider)}
                  value={t("investment.dataSources.usage", {
                    calls: provider.calls,
                    limit: provider.limit,
                  })}
                />
                <Text.Caption
                  tabular
                  tone="secondary"
                  value={`${Math.round(progress * 100)}%`}
                />
              </View>
              <ProgressBar
                accessibilityLabel={name}
                markAt={mark ?? undefined}
                progress={progress}
                testID={dataSourcesTestIds.usageBar(provider.provider)}
                tone={usageTone(provider)}
              />
              {provider.jobSharePercent !== null ? (
                <Text.Caption
                  tone="secondary"
                  value={t("investment.dataSources.shareMark", {
                    percent: provider.jobSharePercent,
                  })}
                />
              ) : null}
            </View>
          ) : (
            <Text.Caption
              testID={dataSourcesTestIds.usage(provider.provider)}
              value={t("investment.dataSources.unlimited", {
                calls: provider.calls,
              })}
            />
          )}
          <View style={styles.facts}>
            <View style={styles.fact}>
              <Text.Caption
                tone="secondary"
                value={t("investment.dataSources.lastSuccess")}
              />
              <Text.Caption
                value={success ?? t("investment.dataSources.notUsed")}
              />
            </View>
            <View style={styles.fact}>
              <Text.Caption
                tone="secondary"
                value={t("investment.dataSources.lastError")}
              />
              <Text.Caption
                value={
                  failure
                    ? `${failure}${provider.lastError ? ` · ${provider.lastError}` : ""}`
                    : t("investment.dataSources.noError")
                }
              />
            </View>
            <View style={styles.fact}>
              <Text.Caption
                tone="secondary"
                value={t("investment.dataSources.servesLabel")}
              />
              <Text.Caption value={served} />
            </View>
            {provider.official ? null : (
              <View style={styles.fact}>
                <Text.Caption
                  tone="secondary"
                  value={t("investment.dataSources.unofficial")}
                />
              </View>
            )}
          </View>
          <Button.Secondary
            disabled={vm.testing !== null || provider.status === "DISABLED"}
            label={
              vm.testing === provider.provider
                ? t("investment.dataSources.testing")
                : t("investment.dataSources.test")
            }
            loading={vm.testing === provider.provider}
            onPress={() => vm.onTest(provider.provider)}
            testID={dataSourcesTestIds.test(provider.provider)}
          />
          {outcomeText() ? (
            <Text.Caption
              testID={dataSourcesTestIds.testResult(provider.provider)}
              tone="secondary"
              value={outcomeText() as string}
            />
          ) : null}
        </View>
      </Card>
    </View>
  );
}

export default ProviderCard;

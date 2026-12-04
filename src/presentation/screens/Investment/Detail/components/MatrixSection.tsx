import { View } from "react-native";

import { Badge, Button, Card, Section, Text } from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import { InvestmentAssetDetail } from "@domain/entities/investment/InvestmentEntities";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import matrixTestIds from "@screens/Investment/Matrix/testIds";
import { formatDay } from "@screens/Investment/models/format";

import { useMatrixSectionViewModel } from "../hooks";

// Spec 142 FR 22, 27 and the "Detalhe do ativo: seção Análise" artboard.
function MatrixSection(props: { asset: InvestmentAssetDetail }) {
  const vm = useMatrixSectionViewModel(props.asset);
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const { spacing } = useKitTheme();

  if (!vm.visible || !vm.data) {
    return null;
  }

  const { changes, evolution, latest, totalReviews } = vm.data;

  return (
    <Section title={t("investment.matrix.analysis.title")}>
      <Card testID={matrixTestIds.analysis.root}>
        <View style={{ gap: spacing.md }}>
          {latest ? (
            <View
              style={{ gap: spacing.xs }}
              testID={matrixTestIds.analysis.score}
            >
              <Text.Caption
                tone="secondary"
                value={t("investment.matrix.analysis.latest")}
              />
              <View
                style={{
                  alignItems: "center",
                  flexDirection: "row",
                  gap: spacing.sm,
                }}
              >
                <Text.Display
                  value={latest.score === null ? "—" : String(latest.score)}
                />
                <Badge
                  label={
                    latest.failed
                      ? t("investment.matrix.failed")
                      : t("investment.matrix.approved")
                  }
                  tone={latest.failed ? "expense" : "income"}
                />
              </View>
              <Text.Caption
                tone="secondary"
                value={`${formatDay(latest.reviewedOn, localeTag)} · ${latest.byName} · ${t(
                  "investment.matrix.answered",
                  { answered: latest.answered, total: latest.total },
                )}`}
              />
              {latest.failingQuestions.map((item) => (
                <Text.Body
                  key={`${item.groupName}-${item.questionText}`}
                  tone="expense"
                  value={t("investment.matrix.failedBecause", {
                    group: item.groupName,
                    question: item.questionText,
                  })}
                />
              ))}
              {latest.perGroup.map((group) => (
                <Text.Caption
                  key={group.groupId ?? group.name}
                  tone="secondary"
                  value={`${group.name}: ${group.yes}/${group.answered}`}
                />
              ))}
            </View>
          ) : (
            <Text.Caption
              tone="secondary"
              value={t("investment.matrix.analysis.empty")}
            />
          )}
          {evolution.length > 1 ? (
            <View style={{ gap: spacing.xxs }}>
              <Text.BodyStrong
                value={t("investment.matrix.analysis.evolution")}
              />
              <Text.Body
                value={evolution
                  .map((point) =>
                    point.score === null ? "—" : String(point.score),
                  )
                  .join(" → ")}
              />
            </View>
          ) : null}
          {latest?.previousReviewedOn && changes.length > 0 ? (
            <View style={{ gap: spacing.xxs }}>
              <Text.BodyStrong
                value={t("investment.matrix.analysis.changesSince", {
                  date: formatDay(latest.previousReviewedOn, localeTag),
                })}
              />
              {changes.map((change) => (
                <Text.Caption
                  key={`${change.groupName}-${change.questionText}`}
                  tone="secondary"
                  value={`${change.questionText}: ${change.before} → ${change.after}`}
                />
              ))}
            </View>
          ) : null}
          <View
            style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}
          >
            {totalReviews > 0 ? (
              <Button.Secondary
                label={t("investment.matrix.history.open", {
                  count: totalReviews,
                })}
                onPress={vm.onOpenHistory}
                testID={matrixTestIds.analysis.history}
              />
            ) : null}
            {vm.readOnly ? null : (
              <Button.Ghost
                label={
                  vm.hasGroups
                    ? t("investment.matrix.groupsOfAsset")
                    : t("investment.matrix.chooseGroups")
                }
                onPress={vm.onChooseGroups}
                testID={matrixTestIds.analysis.chooseGroups}
              />
            )}
          </View>
        </View>
      </Card>
    </Section>
  );
}

export default MatrixSection;

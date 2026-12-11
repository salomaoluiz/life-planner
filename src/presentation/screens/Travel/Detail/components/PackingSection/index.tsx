import { View } from "react-native";

import {
  Badge,
  Button,
  Card,
  ColorDot,
  ErrorState,
  ProgressBar,
  Text,
} from "@components";
import Skeleton from "@components/Skeleton";
import { Trip } from "@domain/entities/travel/TripEntities";
import { packingCategoryMeta } from "@presentation/constants/packingColors";
import { useTranslation } from "@presentation/i18n";
import travelTestIds from "@screens/Travel/testIds";

import useStyles from "./styles";
import usePackingSectionViewModel from "./usePackingSectionViewModel";

const ids = travelTestIds.detail.packing;

interface Props {
  canWrite: boolean;
  trip: Trip;
}

// Spec 156 FR 22 ("Web · Detalhe da viagem: seção Mala"): the title, "N of M packed", a "K to buy" chip, a progress bar,
// up to four category cards and "See packing list"; read only has no add or apply.
function PackingSection({ canWrite, trip }: Props) {
  const { t } = useTranslation();
  const { styles } = useStyles();
  const vm = usePackingSectionViewModel(trip, canWrite);

  function renderBody() {
    if (vm.errorKey) {
      return (
        <ErrorState
          message={t(vm.errorKey)}
          onRetry={vm.onRetry}
          retryLabel={t("travel.packing.retry")}
        />
      );
    }
    if (vm.isLoading) {
      return <Skeleton.Card />;
    }
    if (vm.isEmpty) {
      return (
        <View style={styles.empty} testID={ids.empty}>
          <Text.BodyStrong value={t("travel.packing.empty.title")} />
          <Text.Body tone="secondary" value={t("travel.packing.empty.body")} />
        </View>
      );
    }

    const label = t("travel.packing.counts", { ...vm.counts });

    return (
      <View style={styles.section}>
        <ProgressBar
          accessibilityLabel={label}
          progress={
            vm.counts.total === 0 ? 0 : vm.counts.packed / vm.counts.total
          }
        />
        {vm.counts.packed === vm.counts.total ? (
          <Text.BodyStrong value={`${t("travel.packing.allPacked")} ✓`} />
        ) : null}
        <View style={styles.cards}>
          {vm.cards.map((category, index) => {
            const color = packingCategoryMeta(category.preset).color;

            return (
              <View key={category.key} style={styles.card}>
                <Card onPress={vm.onOpen} testID={ids.category(index)}>
                  <View style={styles.cardTitle}>
                    <ColorDot color={color} />
                    <Text.BodyStrong value={category.name} />
                  </View>
                  <Text.Caption
                    tone="secondary"
                    value={t("travel.packing.categoryCount", {
                      packed: category.packed,
                      total: category.total,
                    })}
                  />
                  <ProgressBar
                    accessibilityLabel={category.name}
                    progress={
                      category.total === 0
                        ? 0
                        : category.packed / category.total
                    }
                  />
                </Card>
              </View>
            );
          })}
        </View>
        {vm.more > 0 ? (
          <Text.Caption
            tone="secondary"
            value={t("travel.packing.moreCategories", { count: vm.more })}
          />
        ) : null}
        <Button.Ghost
          inline
          label={t("travel.packing.seeAll", { count: vm.counts.total })}
          onPress={vm.onOpen}
          testID={ids.seeAll}
        />
      </View>
    );
  }

  return (
    <Card testID={ids.section}>
      <View style={styles.section}>
        <View style={styles.header}>
          <View style={styles.body}>
            <Text.Heading value={t("travel.packing.title")} />
            {vm.counts.total > 0 ? (
              <Text.Caption
                tone="secondary"
                value={t("travel.packing.counts", { ...vm.counts })}
              />
            ) : null}
          </View>
          {vm.counts.toBuy > 0 ? (
            <Badge
              label={t("travel.packing.toBuyCount", { count: vm.counts.toBuy })}
              tone="warning"
            />
          ) : null}
          <View style={styles.actions}>
            {vm.canWrite ? (
              <>
                <Button.Secondary
                  label={t("travel.packing.apply")}
                  onPress={vm.onApply}
                  testID={ids.apply}
                />
                <Button.Secondary
                  label={`+ ${t("travel.packing.add")}`}
                  onPress={vm.onAdd}
                  testID={ids.add}
                />
              </>
            ) : null}
          </View>
        </View>
        {renderBody()}
      </View>
    </Card>
  );
}

export default PackingSection;

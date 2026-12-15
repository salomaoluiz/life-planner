import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  Callout,
  Card,
  ErrorState,
  SearchField,
  Text,
  useDensity,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import travelTestIds from "@screens/Travel/testIds";

import { DestinationCityVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.cityModal;

// Spec 158 FR 6: two columns on a wide screen (left: the search field and up to 5 candidates as radio buttons; right: the
// selected city with its region, time zone, altitude and typical climate), one compact column in a bottom sheet on a phone.
function Wide({ vm }: AdaptiveViewProps<DestinationCityVM>) {
  const { t } = useTranslation();
  const { styles } = useStyles();
  const compact = useDensity().density === "compact";

  function renderCandidates() {
    if (vm.isLoading) {
      return <Skeleton.Card />;
    }
    if (vm.failed && vm.items.length === 0) {
      return (
        <ErrorState
          message={t("travel.weather.cityModal.error")}
          onRetry={vm.onRetry}
          retryLabel={t("travel.weather.retry")}
          testID={ids.error}
        />
      );
    }
    if (vm.items.length === 0) {
      return (
        <Text.Caption
          tone="secondary"
          value={t("travel.weather.cityModal.noResults")}
        />
      );
    }

    return (
      <View
        accessibilityLabel={t("travel.weather.cityModal.candidates")}
        accessibilityRole="radiogroup"
        style={styles.candidates}
      >
        {vm.items.map((item, index) => {
          const checked = item.sourceId === vm.selectedId;

          return (
            <Card
              accent={checked}
              accessibilityLabel={`${item.name} ${item.region ?? ""}`}
              key={item.sourceId}
              onPress={() => vm.onChoose(item.sourceId)}
              padding="sm"
              testID={ids.candidate(index)}
            >
              <View style={styles.candidate}>
                <Text.BodyStrong value={item.name} />
                <Text.Caption tone="secondary" value={item.region ?? ""} />
              </View>
            </Card>
          );
        })}
      </View>
    );
  }

  function renderSelected() {
    const { selected } = vm;

    if (!selected) {
      return null;
    }

    return (
      <View style={styles.column}>
        <Text.BodyStrong value={t("travel.weather.cityModal.selected")} />
        <Card padding="md" variant="raised">
          <View style={styles.selected}>
            <Text.Heading value={selected.name} />
            {selected.region ? (
              <Text.Caption tone="secondary" value={selected.region} />
            ) : null}
            <Text.Caption
              tone="secondary"
              value={t("travel.weather.cityModal.timeZone", {
                zone: selected.timezone,
              })}
            />
            {selected.elevation !== undefined ? (
              <Text.Caption
                tone="secondary"
                value={t("travel.weather.cityModal.altitude", {
                  meters: selected.elevation,
                })}
              />
            ) : null}
          </View>
        </Card>
        {selected.typical ? (
          <Callout tone="accent">
            <Text.Body
              value={t("travel.weather.cityModal.typical", {
                max: selected.typical.max,
                min: selected.typical.min,
                month: selected.typical.month,
              })}
            />
          </Callout>
        ) : null}
      </View>
    );
  }

  return (
    <BottomSheet
      closeLabel={t("travel.weather.cityModal.cancel")}
      onClose={vm.onClose}
      presentation="inline"
      size="form"
      subtitle={t("travel.weather.cityModal.subtitle")}
      testID={ids.modal}
      title={t("travel.weather.cityModal.title", { name: vm.name })}
      visible
    >
      <View style={compact ? styles.columnsCompact : styles.columns}>
        <View style={styles.column}>
          <Text.BodyStrong value={t("travel.weather.cityModal.search")} />
          <SearchField
            clearLabel={t("travel.weather.cityModal.cancel")}
            onChangeText={vm.onSearch}
            placeholder={vm.name}
            testID={ids.search}
            value={vm.text}
          />
          {renderCandidates()}
          <Text.Caption
            tone="secondary"
            value={t("travel.weather.cityModal.hint", { country: vm.country })}
          />
        </View>
        {renderSelected()}
      </View>
      <Button.Primary
        disabled={!vm.selected || vm.isSaving}
        fullWidth
        label={t("travel.weather.cityModal.use")}
        onPress={vm.onSave}
        testID={ids.save}
      />
      <Button.Ghost
        label={t("travel.weather.cityModal.cancel")}
        onPress={vm.onClose}
        testID={ids.cancel}
      />
    </BottomSheet>
  );
}

export default Wide;

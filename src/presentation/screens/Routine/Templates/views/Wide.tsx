import { View } from "react-native";

import {
  AdaptiveViewProps,
  Button,
  Chip,
  Icon,
  Screen,
  Text,
  Touchable,
} from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

import TemplatesGate from "../components/TemplatesGate";
import TemplatesList from "../components/TemplatesList";
import { TemplatesVM } from "../hooks";
import styles from "../styles";

const ids = routineTestIds.templates;

// "Web · Modelos": the back link "Rotinas", the title with its subtitle and "New routine", the filter chips, then a section per
// group of presets and "Your templates" (3 cards a row on a wide window, 2 on a tablet).
function Wide({ vm }: AdaptiveViewProps<TemplatesVM>) {
  const { t } = useTranslation();
  const { colors } = useKitTheme();

  return (
    <Screen scroll testID={ids.screen}>
      <View style={styles.screen}>
        <Touchable
          accessibilityRole="button"
          minTouchTarget={false}
          onPress={vm.onBack}
          style={styles.back}
          testID={ids.back}
        >
          <Icon color={colors.accentText} name="chevron-left" size={16} />
          <Text.Caption
            size={13}
            tone="accent"
            value={t("routines.templates.back")}
            weight="800"
          />
        </Touchable>
        <View style={styles.header}>
          <View style={styles.grow}>
            <Text.Display
              accessibilityRole="header"
              size={28}
              value={t("routines.templates.title")}
              weight="800"
            />
            <Text.Caption
              size={14}
              tone="secondary"
              value={t("routines.templates.subtitle")}
              weight="600"
            />
          </View>
          <Button.Primary
            label={t("routines.list.newShort")}
            onPress={vm.onNew}
            size="detail"
            strong
            testID={ids.new}
          />
        </View>
        {vm.model ? (
          <View
            accessibilityLabel={t("routines.templates.filterLabel")}
            style={styles.chips}
            testID={ids.chips}
          >
            {vm.model.chips.map((chip) => (
              <Chip
                key={chip.key}
                label={chip.label}
                onPress={() => vm.onFilter(chip.key)}
                selected={vm.filter === chip.key}
                snug={false}
                strong
                testID={chip.testID}
                variant="ink"
              />
            ))}
          </View>
        ) : null}
        <TemplatesGate vm={vm}>
          <TemplatesList layout="wide" vm={vm} />
        </TemplatesGate>
      </View>
    </Screen>
  );
}

export default Wide;

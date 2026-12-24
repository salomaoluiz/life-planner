import { ScrollView, View } from "react-native";

import { AdaptiveViewProps, Chip, IconButton, Screen, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

import TemplatesGate from "../components/TemplatesGate";
import TemplatesList from "../components/TemplatesList";
import { TemplatesVM } from "../hooks";
import styles from "../styles";

const ids = routineTestIds.templates;
const BACK_RADIUS = 12;
const BACK_SIZE = 44;

// "Celular · Modelos": a header with a 44 px back button and the 20/800 title, the filter chips in a row that scrolls, then the
// sections: "Your templates" first, then each group "· from the app".
function Compact({ vm }: AdaptiveViewProps<TemplatesVM>) {
  const { t } = useTranslation();

  return (
    <Screen testID={ids.screen}>
      <View style={styles.compactHeader}>
        <IconButton
          accessibilityLabel={t("routines.templates.back")}
          cornerRadius={BACK_RADIUS}
          diameter={BACK_SIZE}
          name="chevron-left"
          onPress={vm.onBack}
          size={18}
          testID={ids.back}
          variant="soft"
        />
        <Text.Display
          accessibilityRole="header"
          size={20}
          value={t("routines.templates.title")}
          weight="800"
        />
      </View>
      {vm.model ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          testID={ids.chips}
        >
          <View style={styles.chipsScroll}>
            {vm.model.chips.map((chip) => (
              <Chip
                key={chip.key}
                label={chip.label}
                onPress={() => vm.onFilter(chip.key)}
                selected={vm.filter === chip.key}
                strong
                testID={chip.testID}
                variant="ink"
              />
            ))}
          </View>
        </ScrollView>
      ) : null}
      <ScrollView contentContainerStyle={styles.compactBody}>
        <TemplatesGate vm={vm}>
          <TemplatesList layout="compact" vm={vm} />
        </TemplatesGate>
      </ScrollView>
    </Screen>
  );
}

export default Compact;

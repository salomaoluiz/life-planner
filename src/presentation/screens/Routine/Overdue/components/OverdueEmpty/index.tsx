import { View } from "react-native";

import { Card, Icon, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import useStyles from "@screens/Routine/Overdue/styles";
import routineTestIds from "@screens/Routine/testIds";

const RADIUS = 18;
const CHECK = 40;

// Spec 179 FR 12: "Nothing overdue here": a white card with a green check (the missed section still shows under it).
function OverdueEmpty() {
  const { styles, theme } = useStyles();
  const { t } = useTranslation();

  return (
    <Card
      cornerRadius={RADIUS}
      padding="none"
      testID={routineTestIds.overdue.empty}
    >
      <View style={styles.emptyBody}>
        <Icon color={theme.colors.income} name="check" size={CHECK} />
        <Text.Heading
          size={16}
          value={t("routines.overdue.empty.title")}
          weight="800"
        />
        <Text.Caption
          align="center"
          size={13}
          tone="secondary"
          value={t("routines.overdue.empty.body")}
          weight="600"
        />
      </View>
    </Card>
  );
}

export default OverdueEmpty;

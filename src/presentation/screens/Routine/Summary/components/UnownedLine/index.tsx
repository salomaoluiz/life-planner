import { View } from "react-native";

import { SurfaceBlock, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import styles from "@screens/Routine/Summary/styles";
import routineTestIds from "@screens/Routine/testIds";

export interface UnownedLineProps {
  body: string;
  compact?: boolean;
  count: string;
}

const ids = routineTestIds.summary;

// FR 16: "No fixed owner", the missed ones of "any member" and "several" tasks, blaming nobody. A dashed block, never a card of
// a person.
function UnownedLine({ body, compact, count }: UnownedLineProps) {
  const { t } = useTranslation();
  const title = (
    <Text.BodyStrong
      size={14}
      value={t("routines.summary.unowned.title")}
      weight="800"
    />
  );
  const total = (
    <Text.BodyStrong
      size={14}
      testID={`${ids.unowned}-count`}
      tone="expense"
      value={count}
      weight="800"
    />
  );

  if (compact) {
    return (
      <View testID={ids.unowned}>
        <SurfaceBlock gap={2} variant="dashedPhone">
          <View style={styles.rowBetween}>
            {title}
            {total}
          </View>
          <Text.Caption size={12} tone="secondary" value={body} weight="600" />
        </SurfaceBlock>
      </View>
    );
  }

  return (
    <View testID={ids.unowned}>
      <SurfaceBlock variant="dashed">
        <View style={styles.row}>
          {title}
          <View style={styles.grow}>
            <Text.Caption
              size={13}
              tone="secondary"
              value={body}
              weight="600"
            />
          </View>
          {total}
        </View>
      </SurfaceBlock>
    </View>
  );
}

export default UnownedLine;

import { View } from "react-native";

import {
  AmountInput,
  Button,
  Callout,
  SegmentedControl,
  Text,
} from "@components";
import { useTranslation } from "@presentation/i18n";

import { SourceView } from "../hooks";
import useStyles from "../styles";
import testIds from "../testIds";

interface Props {
  index: number;
  onCap: (key: string, cents: number) => void;
  onMode: (key: string, mode: "SINCE_START" | "WHOLE_BALANCE") => void;
  onRemove: (key: string) => void;
  source: SourceView;
}

function modeHintKey(source: SourceView) {
  if (!source.hasMode) {
    return "financial.goals.mode.assetHint";
  }

  return source.mode === "SINCE_START"
    ? "financial.goals.mode.sinceStartHint"
    : "financial.goals.mode.wholeHint";
}

// Spec 168 FR 4, 6, 27: the mode toggle (accounts only) with its hint, the optional cap, the overlap warning and
// "Remover". Shared by the inline block of the wide form and the small sheet of the mobile one.
function SourceFields({ index, onCap, onMode, onRemove, source }: Props) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  return (
    <View style={styles.block}>
      {source.hasMode ? (
        <SegmentedControl
          accessibilityLabel={t("financial.goals.form.sources")}
          onChange={(value) =>
            onMode(
              source.key,
              value === "SINCE_START" ? "SINCE_START" : "WHOLE_BALANCE",
            )
          }
          options={[
            { label: t("financial.goals.mode.whole"), value: "WHOLE_BALANCE" },
            {
              label: t("financial.goals.mode.sinceStart"),
              value: "SINCE_START",
            },
          ]}
          testID={testIds.sourceMode(index)}
          value={source.mode}
        />
      ) : null}
      <Text.Caption tone="secondary" value={t(modeHintKey(source))} />
      <AmountInput
        currency="BRL"
        label={t("financial.goals.form.cap")}
        onChange={(cents) => onCap(source.key, cents)}
        size="compact"
        testID={testIds.cap(index)}
        value={source.capCents}
      />
      {source.overlaps.map((overlap) => (
        <Callout
          key={`${overlap.goalId ?? overlap.tripId}`}
          testID={testIds.overlap}
          tone="warning"
        >
          <Text.Caption
            tone="warning"
            value={t("financial.goals.overlap", { name: overlap.name })}
          />
        </Callout>
      ))}
      <Button.Ghost
        inline
        label={t("financial.goals.form.removeSource")}
        onPress={() => onRemove(source.key)}
        testID={testIds.removeSource(index)}
        tone="expense"
      />
    </View>
  );
}

export type { Props as SourceFieldsProps };
export default SourceFields;

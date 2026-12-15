import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  Callout,
  Checkbox,
  RadioGroup,
  Text,
  useDensity,
} from "@components";
import { useTranslation } from "@presentation/i18n";
import useStyles from "@screens/Travel/Modals/SplitShared/styles";
import travelTestIds from "@screens/Travel/testIds";

import { SplitSetupVM } from "../hooks";

const ids = travelTestIds.split;

// Spec 159 section 8 ("Web · Ativar divisão e grupos (modal 2 colunas)"): the default rule on the left, the groups with
// Join / Separate on the right; a bottom sheet on a phone.
function Wide({ vm }: AdaptiveViewProps<SplitSetupVM>) {
  const { t } = useTranslation();
  const { styles } = useStyles();
  const compact = useDensity().density === "compact";

  return (
    <BottomSheet
      closeLabel={t("travel.split.setup.title")}
      footer={
        <Button.Primary
          label={t("travel.split.setup.save")}
          loading={vm.saving}
          onPress={vm.onSave}
          testID={ids.setupSave}
        />
      }
      footerSecondary={
        vm.enabled ? (
          <Button.Secondary
            label={t("travel.split.setup.off")}
            onPress={vm.onTurnOff}
          />
        ) : undefined
      }
      onClose={vm.onClose}
      presentation="inline"
      size="form"
      title={t("travel.split.setup.title")}
      visible
    >
      <View style={compact ? styles.columnsCompact : styles.columns}>
        <View style={styles.column}>
          <Text.Heading value={t("travel.split.setup.ruleTitle")} />
          <RadioGroup
            accessibilityLabel={t("travel.split.setup.ruleTitle")}
            onChange={vm.onRule}
            options={[
              {
                label: `${t("travel.split.setup.rule.equalAll")} · ${t("travel.split.setup.rule.equalAllHint")}`,
                value: "EQUAL_ALL",
              },
              {
                label: `${t("travel.split.setup.rule.none")} · ${t("travel.split.setup.rule.noneHint")}`,
                value: "NONE",
              },
            ]}
            testID={ids.setupRule(vm.rule === "NONE" ? "none" : "equalAll")}
            value={vm.rule}
          />
          <Text.Caption tone="secondary" value={t("travel.split.setup.note")} />
        </View>
        <View style={styles.column}>
          <Text.Heading value={t("travel.split.setup.groups")} />
          {vm.groups.map((group, index) => (
            <View key={group.id ?? `new-${index}`} style={styles.group}>
              <View style={styles.body}>
                <Text.BodyStrong
                  value={
                    group.name || group.travelerIds.map(vm.nameOf).join(" e ")
                  }
                />
                <Text.Caption
                  tone="secondary"
                  value={group.travelerIds.map(vm.nameOf).join(", ")}
                />
              </View>
              <Button.Ghost
                inline
                label={t("travel.split.setup.separate")}
                onPress={() => vm.onSeparate(index)}
                testID={ids.setupSeparate}
              />
            </View>
          ))}
          {vm.free.map((guest) => (
            <Checkbox
              checked={vm.picked.includes(guest.id)}
              key={guest.id}
              label={guest.name}
              onChange={() => vm.onPick(guest.id)}
            />
          ))}
          {vm.free.length > 1 ? (
            <Button.Secondary
              disabled={vm.picked.length < 2}
              label={t("travel.split.setup.join")}
              onPress={vm.onJoin}
              testID={ids.setupJoin}
            />
          ) : null}
          {vm.failed ? (
            <Callout role="alert" tone="expense">
              <Text.Body value={t("travel.split.unavailable")} />
            </Callout>
          ) : null}
        </View>
      </View>
    </BottomSheet>
  );
}

export default Wide;

import { View } from "react-native";

import { Card, LegendKey, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import { BalanceUI } from "@screens/Routine/Balance/models/BalanceUIModel";
import useStyles, { PHONE, WEB } from "@screens/Routine/Balance/styles";

import PersonBlock from "./PersonBlock";
import PersonRow from "./PersonRow";
import UnassignedRow from "./UnassignedRow";

export interface LoadListProps {
  compact: boolean;
  memberId?: string;
  onSelect: (id: string) => void;
  ui: BalanceUI;
}

// Spec 176 FR 13: "Load per person" (the title with the legend on the web, with the average on the phone), one row
// per member and the "No fixed owner" box.
function LoadList({ compact, memberId, onSelect, ui }: LoadListProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const mean = t("routines.balance.mean", { value: ui.meanLabel });
  const title = t("routines.balance.loadTitle");

  return (
    <Card
      cornerRadius={compact ? PHONE.cardRadius : WEB.cardRadius}
      padding={compact ? "md" : "lg"}
    >
      <View style={styles.section}>
        {compact ? (
          <Text.BodyStrong
            value={
              ui.showPlanned && ui.meanLabel ? `${title} · ${mean}` : title
            }
          />
        ) : (
          <View style={styles.legend}>
            <View style={styles.fill}>
              <Text.BodyStrong value={title} />
            </View>
            {ui.showPlanned ? (
              <LegendKey kind="planned" label={t("routines.balance.planned")} />
            ) : null}
            {ui.showDone ? (
              <LegendKey kind="done" label={t("routines.balance.done")} />
            ) : null}
            {ui.showPlanned && ui.meanLabel ? (
              <LegendKey kind="mean" label={mean} />
            ) : null}
          </View>
        )}
        {ui.people.map((person) =>
          compact ? (
            <PersonBlock
              key={person.id}
              meanRatio={ui.meanRatio}
              onPress={onSelect}
              person={person}
              showDone={ui.showDone}
              showPlanned={ui.showPlanned}
            />
          ) : (
            <PersonRow
              key={person.id}
              meanRatio={ui.meanRatio}
              onPress={onSelect}
              person={person}
              selected={person.id === memberId}
              showDone={ui.showDone}
              showPlanned={ui.showPlanned}
            />
          ),
        )}
        {ui.unassigned && ui.showPlanned ? (
          <UnassignedRow compact={compact} unassigned={ui.unassigned} />
        ) : null}
        {compact ? (
          <Text.Caption tone="accent" value={t("routines.balance.tapPerson")} />
        ) : null}
      </View>
    </Card>
  );
}

export default LoadList;

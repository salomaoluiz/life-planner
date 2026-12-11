import { View } from "react-native";

import { Button, Callout, Card, Text, Touchable } from "@components";
import { TripHomeLineKind } from "@domain/entities/travel/TripHomeEntities";
import { useTranslation } from "@presentation/i18n";
import {
  TravelBeforeCardUIModel,
  TravelTone,
} from "@screens/Home/models/TravelHomeUIModel";
import homeTestIds from "@screens/Home/testIds";

import CardHead from "./CardHead";
import useStyles from "./styles";

interface Props {
  model: TravelBeforeCardUIModel;
  onLine: (id: string, kind: TripHomeLineKind) => void;
  onOpen: (id: string) => void;
  onStart: (id: string) => void;
}

export const TEXT_TONES = {
  accent: "accent",
  error: "expense",
  neutral: "primary",
  warning: "warning",
} as const satisfies Record<TravelTone, string>;

// Spec 154 FR 5-10: the countdown (or "Started? Start the trip"), the pending lines and "Open trip".
function TripBeforeCard({ model, onLine, onOpen, onStart }: Props) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const { head } = model;

  return (
    <Card fill padding="md" testID={homeTestIds.travelCard("before")}>
      <View style={styles.card}>
        <CardHead head={head} />
        {model.started ? (
          <Callout tone="warning">
            <Text.Body value={t("home.travel.started")} />
            {head.canWrite ? (
              <Button.Primary
                label={t("home.travel.start")}
                onPress={() => onStart(head.id)}
                testID={homeTestIds.travelStart}
              />
            ) : null}
          </Callout>
        ) : (
          <View testID={homeTestIds.travelCountdown}>
            <Text.Heading
              value={t(model.countdown.key, model.countdown.params)}
            />
          </View>
        )}
        <View style={styles.lines}>
          {model.lines.map((line) => (
            <Touchable
              accessibilityRole="button"
              key={`${line.kind}-${line.texts.map((text) => text.key).join()}`}
              onPress={() => onLine(head.id, line.kind)}
              testID={homeTestIds.travelLine(line.kind)}
            >
              <View style={styles.line}>
                <Text.Body
                  tone={TEXT_TONES[line.tone]}
                  value={line.texts
                    .map((text) => t(text.key, text.params))
                    .join(" · ")}
                />
              </View>
            </Touchable>
          ))}
        </View>
        <View style={styles.actions}>
          <Button.Secondary
            label={t("home.travel.openTrip")}
            onPress={() => onOpen(head.id)}
            testID={homeTestIds.travelOpen}
          />
        </View>
      </View>
    </Card>
  );
}

export default TripBeforeCard;

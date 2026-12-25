import { Fragment } from "react";
import { View } from "react-native";

import {
  Avatar,
  BottomSheet,
  Button,
  Card,
  Divider,
  Text,
  Touchable,
} from "@components";
import { WeekAction } from "@domain/services/routine/routineWeekActions";
import { useTranslation } from "@presentation/i18n";
import StockLines from "@screens/Routine/components/StockLines";
import routineTestIds from "@screens/Routine/testIds";
import { WeekDetailUI } from "@screens/Routine/Week/models/RoutineWeekUIModel";
import useStyles from "@screens/Routine/Week/styles";

export interface WeekSheetProps {
  detail?: WeekDetailUI;
  onAction: (name: WeekAction) => void;
  onClose: () => void;
}

const ids = routineTestIds.week;
const AVATAR = 40;
const BOX_RADIUS = 12;
const PRIMARY_ACTIONS: WeekAction[] = ["done", "doNow", "skip"];

// Spec 178 FR 15: the phone detail: a bottom sheet with the person, the state line, "Skip" + "Do it now" side by side,
// then the other actions as 48 px rows (the same actions and ids as the web detail bar).
function WeekSheet({ detail, onAction, onClose }: WeekSheetProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      frame="request"
      leading={
        detail ? (
          <Avatar
            diameter={AVATAR}
            name={detail.person.neutral ? "·" : detail.person.name}
            neutral={detail.person.neutral}
          />
        ) : undefined
      }
      onClose={onClose}
      subtitle={detail?.meta}
      testID={ids.sheet}
      title={detail?.name ?? ""}
      visible={!!detail}
    >
      {detail ? (
        <View>
          <Card
            cornerRadius={BOX_RADIUS}
            padding="none"
            testID={ids.detail}
            variant="raised"
          >
            <View style={styles.sheetBox}>
              <Text.Caption
                size={13}
                tone={detail.stateTone}
                value={detail.stateLabel}
                weight="700"
              />
              {detail.reason ? (
                <Text.Caption
                  size={13}
                  testID={ids.detailReason}
                  tone="secondary"
                  value={detail.reason}
                  weight="700"
                />
              ) : null}
              <StockLines
                compact
                items={detail.stockItems}
                taskId={detail.taskId}
                testIDs={ids}
              />
            </View>
          </Card>
          <View style={styles.sheetActions}>
            {detail.actions
              .filter((action) => PRIMARY_ACTIONS.includes(action.name))
              .map((action) =>
                action.primary ? (
                  <Button.Primary
                    key={action.name}
                    label={action.label}
                    onPress={() => onAction(action.name)}
                    size="dialog"
                    strong
                    style={styles.sheetPrimary}
                    testID={ids.detailAction(action.name)}
                  />
                ) : (
                  <Button.Outline
                    key={action.name}
                    label={action.label}
                    onPress={() => onAction(action.name)}
                    size="dialog"
                    strong
                    style={styles.fill}
                    testID={ids.detailAction(action.name)}
                  />
                ),
              )}
          </View>
          {detail.actions
            .filter((action) => !PRIMARY_ACTIONS.includes(action.name))
            .map((action) => (
              <Fragment key={action.name}>
                <Divider />
                <Touchable
                  accessibilityLabel={action.label}
                  accessibilityRole="button"
                  minTouchTarget={false}
                  onPress={() => onAction(action.name)}
                  style={styles.sheetRow}
                  testID={ids.detailAction(action.name)}
                >
                  <Text.BodyStrong
                    size={15}
                    tone={action.name === "open" ? "accent" : "primary"}
                    value={action.label}
                    weight="700"
                  />
                </Touchable>
              </Fragment>
            ))}
        </View>
      ) : null}
    </BottomSheet>
  );
}

export default WeekSheet;

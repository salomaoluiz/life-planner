import { View } from "react-native";

import { Button, Card, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import { PointsRequestUI } from "@screens/Routine/Points/models/PointsUIModel";
import useStyles, { PHONE, WEB } from "@screens/Routine/Points/styles";
import routineTestIds from "@screens/Routine/testIds";

export interface RequestsBlockProps {
  busy: boolean;
  compact: boolean;
  highlightedId?: string;
  onCancel: (id: string) => void;
  onConfirm: (id: string) => void;
  onRefuse: (id: string) => void;
  readOnly: boolean;
  requests: PointsRequestUI[];
}

const ids = routineTestIds.points;

// Spec 189 FR 14-16: the open requests, oldest first. Another member's request has Confirm and Refuse; yours has
// "Cancel request"; alone in the family the card says another member is needed. On the phone only the first one to
// answer is shown as a card (the artboard keeps it to one).
function RequestsBlock(props: RequestsBlockProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const compact = props.compact;
  const requests = props.requests;

  return (
    <View style={styles.section} testID={ids.requests}>
      <Text.Heading
        accessibilityRole="header"
        size={compact ? 15 : 16}
        value={t("routines.points.requests.title")}
        weight="800"
      />
      {requests.length === 0 ? (
        <Text.Caption
          size={13}
          testID={ids.requestsEmpty}
          tone="secondary"
          value={t("routines.points.requests.empty")}
          weight="700"
        />
      ) : null}
      {requests.map((request) => (
        <Card
          accent={request.id === props.highlightedId}
          cornerRadius={compact ? PHONE.cardRadius : WEB.cardRadius}
          key={request.id}
          padding="sm"
          testID={ids.request(request.id)}
          tone="warning"
        >
          <View style={styles.request}>
            <Text.Body size={14} value={request.title} weight="800" />
            <Text.Caption
              size={12}
              tone="secondary"
              value={
                request.note
                  ? `${request.pointsText} · ${request.note}`
                  : request.pointsText
              }
              weight="700"
            />
            {request.needsOther ? (
              <Text.Caption
                size={12}
                tone="secondary"
                value={t("routines.points.nobodyToConfirm")}
                weight="700"
              />
            ) : null}
            {props.readOnly ? null : (
              <View style={styles.actionRow}>
                {request.canConfirm ? (
                  <>
                    <Button.Outline
                      disabled={props.busy}
                      label={t("routines.points.requests.refuse")}
                      onPress={() => props.onRefuse(request.id)}
                      size="row"
                      strong
                      testID={ids.requestRefuse(request.id)}
                    />
                    <Button.Primary
                      disabled={props.busy}
                      label={t("routines.points.requests.confirm")}
                      onPress={() => props.onConfirm(request.id)}
                      size="row"
                      strong
                      testID={ids.requestConfirm(request.id)}
                    />
                  </>
                ) : null}
                {request.canCancel ? (
                  <Button.Outline
                    disabled={props.busy}
                    label={t("routines.points.requests.cancel")}
                    onPress={() => props.onCancel(request.id)}
                    size="row"
                    strong
                    testID={ids.requestCancel(request.id)}
                  />
                ) : null}
              </View>
            )}
          </View>
        </Card>
      ))}
    </View>
  );
}

export default RequestsBlock;

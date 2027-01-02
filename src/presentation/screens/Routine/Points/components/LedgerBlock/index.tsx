import { View } from "react-native";

import { Button, Card, Divider, IconButton, Text } from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import { LedgerLineUI } from "@screens/Routine/Points/models/ledgerLines";
import useStyles, { PHONE, WEB } from "@screens/Routine/Points/styles";
import routineTestIds from "@screens/Routine/testIds";

export interface LedgerBlockProps {
  canNext: boolean;
  canPrev: boolean;
  compact: boolean;
  hasMore: boolean;
  isError: boolean;
  isLoading: boolean;
  lines: LedgerLineUI[];
  loadingMore: boolean;
  monthLabel: string;
  onLoadMore: () => void;
  onNext: () => void;
  onPrev: () => void;
  onRetry: () => void;
  summary?: string;
}

const ids = routineTestIds.points;

// Spec 189 FR 21: "Your statement" of one month with the month arrows, newest first, 50 per page. Only the viewer's own
// lines; undone marks leave no line. The points are written with their sign ("+35", "−120", "0").
function LedgerBlock(props: LedgerBlockProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  return (
    <View style={styles.section} testID={ids.ledger}>
      <View style={styles.header}>
        <View style={styles.fill}>
          <Text.Heading
            accessibilityRole="header"
            size={props.compact ? 15 : 16}
            value={t("routines.points.ledger.title")}
            weight="800"
          />
        </View>
        <View style={styles.monthNav}>
          <IconButton
            accessibilityLabel={t("routines.balance.week.prev")}
            disabled={!props.canPrev}
            name="chevron-left"
            onPress={props.onPrev}
            testID={ids.ledgerMonthPrev}
          />
          <Text.Caption
            size={13}
            testID={ids.ledgerMonth}
            value={props.monthLabel}
            weight="800"
          />
          <IconButton
            accessibilityLabel={t("routines.balance.week.next")}
            disabled={!props.canNext}
            name="chevron-right"
            onPress={props.onNext}
            testID={ids.ledgerMonthNext}
          />
        </View>
      </View>
      {props.summary ? (
        <Text.Caption
          size={12}
          tone="secondary"
          value={props.summary}
          weight="700"
        />
      ) : null}
      <LedgerLines {...props} />
      {props.hasMore ? (
        <Button.Outline
          disabled={props.loadingMore}
          label={t("routines.points.ledger.more")}
          loading={props.loadingMore}
          onPress={props.onLoadMore}
          size="card"
          strong
          testID={ids.ledgerMore}
        />
      ) : null}
    </View>
  );
}

// The lines of the month, its loading and error states.
function LedgerLines(props: LedgerBlockProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  if (props.isError) {
    return (
      <Button.Outline
        label={t("common.actions.tryAgain")}
        onPress={props.onRetry}
        size="card"
        strong
      />
    );
  }

  if (props.isLoading) {
    return <Skeleton.Card />;
  }

  if (props.lines.length === 0) {
    return (
      <Text.Caption
        size={13}
        testID={ids.ledgerEmpty}
        tone="secondary"
        value={t("routines.points.ledger.empty")}
        weight="700"
      />
    );
  }

  return (
    <Card
      cornerRadius={props.compact ? PHONE.cardRadius : WEB.cardRadius}
      padding="sm"
    >
      {props.lines.map((line, index) => (
        <View key={line.key}>
          {index > 0 ? <Divider /> : null}
          <View style={styles.ledgerLine}>
            <Text.Caption
              size={12}
              tone="secondary"
              value={line.date}
              weight="700"
            />
            <View style={styles.text}>
              <Text.Body
                size={13}
                strikethrough={line.struck}
                value={line.title}
                weight="800"
              />
              {line.subtitle ? (
                <Text.Caption
                  size={12}
                  tone="secondary"
                  value={line.subtitle}
                  weight="600"
                />
              ) : null}
            </View>
            <Text.Body
              size={14}
              strikethrough={line.struck}
              tone={line.tone}
              value={line.pointsText}
              weight="800"
            />
          </View>
        </View>
      ))}
    </Card>
  );
}

export default LedgerBlock;

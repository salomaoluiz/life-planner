import { View } from "react-native";

import { Card, Divider, Icon, ProgressBar, Text, Touchable } from "@components";
import Skeleton from "@components/Skeleton";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import useRoutineHomeViewModel from "@screens/Home/hooks/useRoutineHomeViewModel";
import { RoutinesHomeSectionUIModel } from "@screens/Home/models/RoutinesHomeSectionUIModel";
import homeTestIds from "@screens/Home/testIds";

import RoutineHomeLines from "./RoutineHomeLines";
import RoutineHomeRow from "./RoutineHomeRow";
import useStyles from "./styles";

interface Props {
  isSplitLayout: boolean;
  routines: ReturnType<typeof useRoutineHomeViewModel>;
}

const CARD_RADIUS = 18;
const CHECK_ICON = 20;

function CompactCard(props: {
  lines: React.ReactNode;
  onOpen: () => void;
  section: RoutinesHomeSectionUIModel;
}) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const { colors } = useKitTheme();
  const { section } = props;
  const hasLines =
    section.weekLines.length > 0 ||
    !!section.needsYou.overdue ||
    !!section.needsYou.requests ||
    section.points.goals.length > 0 ||
    !!section.points.requests;

  if (section.state === "NOTHING_TODAY") {
    return (
      <Card cornerRadius={CARD_RADIUS} padding="none">
        <Touchable
          accessibilityLabel={`${t("home.routines.nothingToday")} ${section.tomorrowLabel}`}
          accessibilityRole="link"
          onPress={props.onOpen}
          style={styles.emptyRow}
          testID={homeTestIds.routinesNothingToday}
        >
          <View style={styles.grow}>
            <Text.Body
              size={15}
              value={t("home.routines.nothingToday")}
              weight="800"
            />
          </View>
          <Text.Caption size={13} value={section.tomorrowLabel} weight="700" />
        </Touchable>
        {hasLines ? (
          <View style={styles.compactCard}>
            <View style={styles.linesCompact}>{props.lines}</View>
          </View>
        ) : null}
      </Card>
    );
  }

  const head = (
    <View style={styles.compactRow}>
      <Icon color={colors.income} name="check" size={CHECK_ICON} />
      <View style={styles.grow}>
        <Text.Body size={15} value={t("home.routines.allDone")} weight="800" />
      </View>
      <Text.Caption size={13} value={section.allDoneCount} weight="700" />
    </View>
  );

  return (
    <Card cornerRadius={CARD_RADIUS} padding="none">
      <View style={styles.compactCard}>
        <Touchable
          accessibilityLabel={`${t("home.routines.allDone")} ${section.allDoneCount}`}
          accessibilityRole="link"
          onPress={props.onOpen}
          testID={homeTestIds.routinesAllDone}
        >
          {head}
          {hasLines ? null : (
            <ProgressBar
              accessibilityLabel={t("home.routines.progressAria")}
              progress={1}
              testID={homeTestIds.routinesProgress}
              tone="income"
            />
          )}
        </Touchable>
        {hasLines ? (
          <View style={styles.linesCompact}>{props.lines}</View>
        ) : null}
      </View>
    </Card>
  );
}

function ListCard(props: {
  isSplitLayout: boolean;
  lines: React.ReactNode;
  routines: ReturnType<typeof useRoutineHomeViewModel>;
  section: RoutinesHomeSectionUIModel;
}) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const { isSplitLayout, routines, section } = props;
  const main = (
    <View style={isSplitLayout ? styles.column : styles.mainPhone}>
      <View style={isSplitLayout ? styles.header : styles.headerPhone}>
        <Text.Body size={15} value={t("home.routines.today")} weight="800" />
        <Text.Caption size={14} value={section.progressLabel} weight="700" />
      </View>
      <ProgressBar
        accessibilityLabel={t("home.routines.progressAria")}
        progress={section.ratio}
        size="home"
        testID={homeTestIds.routinesProgress}
        tone="income"
      />
      <View style={styles.rows}>
        {section.rows.map((row) => (
          <RoutineHomeRow
            isSplitLayout={isSplitLayout}
            key={`${row.taskId}|${row.dueDate}`}
            onGoalAdd={routines.onRoutineGoalAdd}
            onGoalUndo={routines.onRoutineGoalUndo}
            onOpen={routines.onRoutineOpen}
            onToggle={routines.onRoutineToggle}
            row={row}
          />
        ))}
        {section.moreLabel ? (
          <View>
            <Divider />
            <Touchable
              accessibilityLabel={section.moreLabel}
              accessibilityRole="link"
              onPress={routines.onRoutinesSeeAll}
              style={styles.more}
              testID={homeTestIds.routinesMore}
            >
              <Text.Body
                size={14}
                tone="accent"
                value={section.moreLabel}
                weight="800"
              />
            </Touchable>
          </View>
        ) : null}
      </View>
    </View>
  );

  if (isSplitLayout) {
    return (
      <Card cornerRadius={CARD_RADIUS} padding="none">
        <View style={styles.cardWide}>
          {main}
          <View style={styles.columnRight}>{props.lines}</View>
        </View>
      </Card>
    );
  }

  return (
    <Card cornerRadius={CARD_RADIUS} padding="none">
      <View style={styles.card}>
        {main}
        {props.lines}
      </View>
    </Card>
  );
}

// Spec 181 FR 13-19: the Routines card. LIST: today's progress, up to 3 rows and the extra lines (two columns on the
// wide layout, one column on the phone); NOTHING_TODAY and ALL_DONE: the compact rows that open Today. Errors hide the
// section (the Home blocks fail on their own); the skeleton shows only where the cache last saw the card.
function RoutinesSection({ isSplitLayout, routines }: Props) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const section = routines.data;

  if (!section) {
    return routines.isLoading && routines.lastSeen ? (
      <Card cornerRadius={CARD_RADIUS} padding="none">
        <View style={styles.skeleton} testID={homeTestIds.routinesLoading}>
          <Skeleton.Box borderRadius={7} height={14} width="40%" />
          <Skeleton.Box borderRadius={5} height={10} width="100%" />
          <Skeleton.Box borderRadius={12} height={44} width="100%" />
          <Skeleton.Box borderRadius={12} height={44} width="100%" />
        </View>
      </Card>
    ) : null;
  }

  const loaded = section;

  function linesFor(wide: boolean) {
    return (
      <RoutineHomeLines
        groupLabels={
          wide
            ? {
                needsYou: t("home.routines.needsYou"),
                week: t("home.routines.weekHeader"),
              }
            : undefined
        }
        onOverdue={routines.onRoutineOverdue}
        onPoints={routines.onRoutinePoints}
        onRequests={routines.onRoutineRequests}
        onWeek={routines.onRoutineWeek}
        phone={!wide}
        section={loaded}
      />
    );
  }

  if (section.state === "LIST") {
    return (
      <ListCard
        isSplitLayout={isSplitLayout}
        lines={linesFor(isSplitLayout)}
        routines={routines}
        section={section}
      />
    );
  }

  return (
    <CompactCard
      lines={linesFor(false)}
      onOpen={routines.onRoutinesSeeAll}
      section={section}
    />
  );
}

export default RoutinesSection;

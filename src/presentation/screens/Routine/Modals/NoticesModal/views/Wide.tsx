import { View } from "react-native";

import {
  AdaptiveViewProps,
  Badge,
  BottomSheet,
  Button,
  ErrorState,
  IconTile,
  NoteBox,
  Switch,
  SwitchRow,
  Text,
  TimeRow,
  useDensity,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import {
  subtitleOf,
  toNoticeChips,
} from "@screens/Routine/models/noticesUIModel";
import routineTestIds from "@screens/Routine/testIds";

import { NoticesVM } from "../hooks";
import createStyles from "../styles";

const ids = routineTestIds.notices;

// "Web · Avisos desta rotina" (960 wide, two columns) and "Celular · folha" (the same content as a sheet, the switch in
// the header).
function Wide({ vm }: AdaptiveViewProps<NoticesVM>) {
  const { t } = useTranslation();
  const compact = useDensity().density === "compact";
  const styles = createStyles(compact);
  const { notices } = vm;

  function renderMute() {
    return compact ? (
      <Text.Caption
        lineHeight={17}
        size={12}
        testID={ids.muteHint}
        value={t("routines.notices.muteHintShort")}
        weight="600"
      />
    ) : (
      <SwitchRow
        hint={t("routines.notices.muteHint")}
        label={t("routines.notices.mute")}
        onToggle={vm.onMute}
        testID={ids.mute}
        value={vm.muted}
        variant="panel"
      />
    );
  }

  function renderChips() {
    if (!notices) {
      return null;
    }

    return (
      <View style={styles.typesBlock}>
        {compact ? null : (
          <Text.Caption
            size={13}
            tone="primary"
            value={t("routines.notices.typesEnabled")}
            weight="800"
          />
        )}
        <View style={styles.chips} testID={ids.chips}>
          {toNoticeChips(notices, compact, t).map((chip) => (
            <Badge
              key={chip.type}
              label={chip.label}
              size={compact ? "pillCompact" : "pill"}
              struck={!chip.enabled}
              testID={ids.chip(chip.type)}
              tone={chip.enabled ? "accent" : "neutral"}
            />
          ))}
        </View>
        <Button.Ghost
          inline
          label={t(
            compact
              ? "routines.notices.changeInSettingsShort"
              : "routines.notices.changeInSettings",
          )}
          onPress={vm.onSettings}
          testID={ids.settingsLink}
        />
      </View>
    );
  }

  function renderTimeZone() {
    if (!notices) {
      return null;
    }

    if (compact) {
      return (
        <Text.Caption
          size={11}
          testID={ids.tz}
          value={t("routines.notices.tzLine", { tz: notices.timeZone })}
          weight="600"
        />
      );
    }

    return (
      <NoteBox
        testID={ids.tz}
        text={
          notices.quiet
            ? t("routines.notices.tzHint", {
                end: notices.quiet.end,
                start: notices.quiet.start,
                tz: notices.timeZone,
              })
            : t("routines.notices.tzOnly", { tz: notices.timeZone })
        }
      />
    );
  }

  function renderList() {
    if (vm.muted) {
      return (
        <NoteBox
          testID={ids.muted}
          text={t("routines.notices.muted")}
          variant="state"
        />
      );
    }

    if (vm.empty) {
      return (
        <NoteBox
          testID={ids.empty}
          text={t("routines.notices.empty")}
          variant="state"
        />
      );
    }

    return (
      <View style={styles.list}>
        {vm.rows.map((row) => (
          <TimeRow
            greyed={row.greyed}
            key={row.key}
            sub={row.sub}
            testID={ids.row(row.taskId, row.dueDate)}
            time={row.time}
            title={row.title}
            variant={compact ? "sheet" : "dialog"}
          />
        ))}
      </View>
    );
  }

  function renderBody() {
    if (vm.isLoading) {
      return <Skeleton.Card testID={ids.loading} />;
    }

    if (vm.errorKey || !notices) {
      return (
        <ErrorState
          message={t(vm.errorKey ?? "routines.notices.error")}
          onRetry={vm.onRetry}
          retryLabel={t("routines.notices.retry")}
          testID={ids.error}
        />
      );
    }

    const heading = (
      <Text.Caption
        size={13}
        testID={ids.upcoming}
        tone="primary"
        value={t(
          compact
            ? "routines.notices.upcomingShort"
            : "routines.notices.upcoming",
        )}
        weight="800"
      />
    );
    const foot = (
      <Text.Caption
        size={compact ? 11 : 12}
        testID={ids.foot}
        value={t("routines.notices.upcomingFoot")}
        weight="600"
      />
    );
    const error = vm.saveFailed ? (
      <Text.Caption
        accessibilityLiveRegion="polite"
        tone="expense"
        value={t("routines.notices.saveError")}
      />
    ) : null;

    if (compact) {
      return (
        <>
          {renderMute()}
          {renderChips()}
          {error}
          {heading}
          {renderList()}
          {renderTimeZone()}
        </>
      );
    }

    return (
      <View style={styles.columns}>
        <View style={styles.left}>
          {renderMute()}
          {error}
          {renderChips()}
          {renderTimeZone()}
        </View>
        <View style={styles.right}>
          {heading}
          {renderList()}
          {foot}
        </View>
      </View>
    );
  }

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      frame="notices"
      headerTrailing={
        compact ? (
          <Switch
            initialStatus={vm.muted}
            onToggle={vm.onMute}
            testID={ids.mute}
          />
        ) : undefined
      }
      leading={
        compact ? undefined : (
          <IconTile
            color={vm.tileColor}
            cornerRadius={14}
            diameter={44}
            glyphSize={22}
            name={vm.tileIcon}
          />
        )
      }
      onClose={vm.onClose}
      presentation="inline"
      size="form"
      subtitle={notices ? subtitleOf(notices, compact, t) : undefined}
      testID={ids.screen}
      title={t("routines.notices.title")}
      visible
      wideMaxWidth={960}
    >
      {renderBody()}
    </BottomSheet>
  );
}

export default Wide;

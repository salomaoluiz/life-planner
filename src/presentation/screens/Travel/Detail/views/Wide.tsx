import { View } from "react-native";

import {
  AdaptiveViewProps,
  Avatar,
  Badge,
  BottomSheet,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  IconButton,
  IconTile,
  ReadOnlyNotice,
  Screen,
  SwitchRow,
  Text,
  Toast,
  useDensity,
} from "@components";
import Skeleton from "@components/Skeleton";
import { TripStatus } from "@domain/entities/travel/TripEntities";
import { useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import WeatherDayLines from "@screens/Travel/components/WeatherDayLines";
import countdownText from "@screens/Travel/models/countdownText";
import { countryName } from "@screens/Travel/models/countries";
import { ideaBlockerLabelKey } from "@screens/Travel/models/ideaBlockers";
import travelTestIds from "@screens/Travel/testIds";

import ActionMenu, { ActionMenuItem } from "../components/ActionMenu";
import BookingsSection from "../components/BookingsSection";
import BudgetSection from "../components/BudgetSection";
import ChecklistSection from "../components/ChecklistSection";
import ClosingSection from "../components/ClosingSection";
import CurrencySection from "../components/CurrencySection";
import DaySection from "../components/DaySection";
import ExpensesSection from "../components/ExpensesSection";
import ItinerarySection from "../components/ItinerarySection";
import PackingSection from "../components/PackingSection";
import PlacesSection from "../components/PlacesSection";
import SavingsSection from "../components/SavingsSection";
import SuggestionBanner from "../components/SuggestionBanner";
import TripSplitSection from "../components/TripSplitSection";
import WeatherSection from "../components/WeatherSection";
import { TripDetailVM } from "../hooks";
import useStyles from "../styles";

function Wide({ vm }: AdaptiveViewProps<TripDetailVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const compact = useDensity().density === "compact";
  const { model } = vm;

  function renderBanner() {
    if (!vm.banner) {
      return null;
    }

    const when = vm.banner.when;
    const whenText =
      when.kind === "ago"
        ? t(pluralKey("travel.suggestion.when.ago", when.count), {
            count: when.count,
          })
        : t(`travel.suggestion.when.${when.kind}`);

    return (
      <SuggestionBanner
        actionLabel={t(vm.banner.actionKey)}
        dismissLabel={t("travel.suggestion.notNow")}
        message={t(vm.banner.messageKey, { when: whenText })}
        onAction={vm.onBannerAccept}
        onDismiss={vm.onBannerDismiss}
        testID={travelTestIds.detail.banner}
      />
    );
  }

  function statusItems(): ActionMenuItem[] {
    return vm.statusChoices.map((status) => ({
      key: status,
      label: t(`travel.status.${status}`),
      onPress: () => vm.onStatusChoose(status),
      selected: model?.status === status,
      testID: travelTestIds.detail.statusOption(status),
    }));
  }

  function moreItems(): ActionMenuItem[] {
    const items: ActionMenuItem[] = [];

    if (model?.isIdea) {
      // Spec 164 FR 20: an idea is moved (personal only) or deleted, never cancelled or sent back to an idea.
      if (vm.canMoveToFamily) {
        items.push({
          key: "move",
          label: t("travel.detail.moveToFamily"),
          onPress: vm.onMoveToFamily,
          testID: travelTestIds.detail.moveToFamily,
        });
      }
      items.push({
        destructive: true,
        key: "delete",
        label: t("travel.detail.delete"),
        onPress: vm.onDeleteRequest,
        testID: travelTestIds.detail.delete,
      });

      return items;
    }

    items.push(
      vm.isReopen
        ? {
            key: "reopen",
            label: t("travel.detail.reopen"),
            onPress: vm.onReopen,
            testID: travelTestIds.detail.reopen,
          }
        : {
            key: "cancel",
            label: t("travel.detail.cancel"),
            onPress: vm.onCancelRequest,
            testID: travelTestIds.detail.cancel,
          },
    );
    if (vm.isReopen) {
      items.push({
        key: "reopenAsIdea",
        label: t("travel.idea.reopenAsIdea"),
        onPress: vm.onBackToIdeaRequest,
        testID: travelTestIds.detail.backToIdea,
      });
    } else if (model?.status === TripStatus.PLANNING) {
      items.push({
        key: "backToIdea",
        label: t("travel.idea.backToIdea"),
        onPress: vm.onBackToIdeaRequest,
        testID: travelTestIds.detail.backToIdea,
      });
    }
    items.push({
      key: "calendar",
      label: vm.calendarActive
        ? t("travel.calendar.menuActive")
        : t("travel.calendar.menu"),
      onPress: vm.onCalendar,
      testID: travelTestIds.detail.calendar,
    });
    if (vm.canMoveToFamily) {
      items.push({
        key: "move",
        label: t("travel.detail.moveToFamily"),
        onPress: vm.onMoveToFamily,
        testID: travelTestIds.detail.moveToFamily,
      });
    }
    items.push({
      destructive: true,
      key: "delete",
      label: t("travel.detail.delete"),
      onPress: vm.onDeleteRequest,
      testID: travelTestIds.detail.delete,
    });

    return items;
  }

  function ownerLabel(): string {
    if (!model) {
      return "";
    }

    return (
      model.ownerName ||
      t(model.isFamily ? "travel.badge.family" : "travel.badge.personal")
    );
  }

  function renderIdeaHeader() {
    if (!model) {
      return null;
    }

    const whenBase = model.ideaWhen.noForecast
      ? t("travel.idea.when.noForecast")
      : model.ideaWhen.text;
    const when = model.ideaWhen.passed
      ? t("travel.idea.when.passed", { when: whenBase })
      : whenBase;
    const duration =
      model.durationDays > 0
        ? t(pluralKey("travel.idea.days", model.durationDays), {
            count: model.durationDays,
          })
        : undefined;
    const whenDuration = [when, duration].filter(Boolean).join(" · ");

    return (
      <Card>
        <View style={styles.header}>
          <IconTile color={model.color} name={model.icon} size="lg" />
          <View style={styles.body}>
            <View style={styles.titleLine}>
              <Text.Title
                accessibilityRole="header"
                testID={travelTestIds.detail.name}
                value={model.name}
              />
              <Badge label={t(model.statusKey)} tone="accent" />
              <Badge label={ownerLabel()} testID={travelTestIds.detail.owner} />
            </View>
            <View style={styles.ideaMeta}>
              <Text.BodyStrong
                testID={travelTestIds.detail.destinations}
                value={model.ideaDestinationsLine}
              />
              {whenDuration ? (
                <>
                  <Text.BodyStrong value="·" />
                  <Text.BodyStrong
                    testID={travelTestIds.detail.dates}
                    value={whenDuration}
                  />
                </>
              ) : null}
              {model.currency ? (
                <>
                  <Text.BodyStrong value="·" />
                  <Text.BodyStrong
                    testID={travelTestIds.detail.currency}
                    value={model.currency}
                  />
                </>
              ) : null}
            </View>
          </View>
          {vm.canWrite ? (
            <View style={styles.actions}>
              <Button.Secondary
                label={t("travel.detail.edit")}
                onPress={vm.onEdit}
                testID={travelTestIds.detail.edit}
              />
              {compact ? null : (
                <Button.Primary
                  label={t("travel.idea.plan.title")}
                  onPress={vm.onPlanTrip}
                  testID={travelTestIds.detail.planTrip}
                />
              )}
              <ActionMenu
                anchor={
                  <IconButton
                    accessibilityLabel={t("travel.detail.moreActions")}
                    name="dots-horizontal"
                    onPress={vm.onMoreOpen}
                    testID={travelTestIds.detail.moreActions}
                    variant="raised"
                  />
                }
                closeLabel={t("common.actions.close")}
                items={moreItems()}
                onClose={vm.onMoreClose}
                title={t("travel.detail.moreActions")}
                visible={vm.moreOpen}
              />
            </View>
          ) : null}
        </View>
      </Card>
    );
  }

  function renderHeader() {
    if (!model) {
      return null;
    }
    if (model.isIdea) {
      return renderIdeaHeader();
    }

    const currency = model.currency
      ? t("travel.detail.currencyWithBrl", { currency: model.currency })
      : t("travel.detail.currencyNone");
    const lastDestination =
      model.trip.destinations[model.trip.destinations.length - 1];
    const destinations = [
      model.trip.destinations.map((item) => item.name).join(" → "),
      lastDestination
        ? countryName(lastDestination.countryCode, vm.languageTag)
        : "",
    ]
      .filter(Boolean)
      .join(" · ");

    return (
      <Card>
        <View style={styles.header}>
          <IconTile color={model.color} name={model.icon} size="lg" />
          <View style={styles.body}>
            <View style={styles.titleLine}>
              <Text.Title
                accessibilityRole="header"
                testID={travelTestIds.detail.name}
                value={model.name}
              />
              {vm.canWrite ? (
                <ActionMenu
                  anchor={
                    <Button.Secondary
                      icon="chevron-down"
                      label={t(model.statusKey)}
                      onPress={vm.onStatusOpen}
                      testID={travelTestIds.detail.status}
                    />
                  }
                  closeLabel={t("common.actions.close")}
                  items={statusItems()}
                  onClose={vm.onStatusClose}
                  title={t("travel.detail.statusMenu")}
                  visible={vm.statusOpen}
                />
              ) : (
                <Badge label={t(model.statusKey)} tone="accent" />
              )}
              <Badge label={ownerLabel()} testID={travelTestIds.detail.owner} />
            </View>
            <View style={styles.blocks}>
              <View style={styles.block}>
                <Text.Overline value={t("travel.detail.destinations")} />
                <Text.BodyStrong
                  testID={travelTestIds.detail.destinations}
                  value={destinations}
                />
              </View>
              <View style={styles.block}>
                <Text.Overline value={t("travel.detail.dates")} />
                <Text.BodyStrong
                  testID={travelTestIds.detail.dates}
                  value={`${model.dateLine} · ${t(
                    pluralKey("travel.detail.duration", model.durationDays),
                    { count: model.durationDays },
                  )}`}
                />
              </View>
              <View style={styles.block}>
                <Text.Overline value={t("travel.detail.currency")} />
                <Text.BodyStrong
                  testID={travelTestIds.detail.currency}
                  value={currency}
                />
              </View>
            </View>
          </View>
          {model.trip.status !== TripStatus.IDEA ? (
            <View style={styles.actions}>
              {model.status === TripStatus.DONE ? (
                <Button.Primary
                  icon="chart-bar"
                  label={t("travel.detail.seeReport")}
                  onPress={vm.onReport}
                  testID={travelTestIds.detail.report}
                />
              ) : (
                <Button.Secondary
                  label={t("travel.detail.report")}
                  onPress={vm.onReport}
                  testID={travelTestIds.detail.report}
                />
              )}
            </View>
          ) : null}
          {vm.canWrite ? (
            <View style={styles.actions}>
              {vm.noticesVisible ? (
                <IconButton
                  accessibilityLabel={t("travel.notices.title")}
                  name="bell-outline"
                  onPress={vm.onNotices}
                  testID={travelTestIds.detail.noticesButton}
                  variant="raised"
                />
              ) : null}
              <Button.Secondary
                label={t("travel.detail.edit")}
                onPress={vm.onEdit}
                testID={travelTestIds.detail.edit}
              />
              <ActionMenu
                anchor={
                  <IconButton
                    accessibilityLabel={t("travel.detail.moreActions")}
                    name="dots-horizontal"
                    onPress={vm.onMoreOpen}
                    testID={travelTestIds.detail.moreActions}
                    variant="raised"
                  />
                }
                closeLabel={t("common.actions.close")}
                items={moreItems()}
                onClose={vm.onMoreClose}
                title={t("travel.detail.moreActions")}
                visible={vm.moreOpen}
              />
            </View>
          ) : null}
        </View>
      </Card>
    );
  }

  function renderPlannedReference() {
    if (!model || !vm.showIdeaReference) {
      return null;
    }

    const estimate = model.ideaEstimate;
    const derived = estimate
      ? [
          estimate.perDayText
            ? t("travel.idea.estimate.perDayLine", {
                amount: estimate.perDayText,
              })
            : undefined,
          estimate.isPerPerson
            ? t("travel.idea.estimate.perPersonLine", {
                amount: estimate.perPersonText,
                count: model.travelerCount,
              })
            : t("travel.idea.estimate.hintPerPerson", {
                amount: estimate.perPersonText,
              }),
        ]
          .filter(Boolean)
          .join(" · ")
      : undefined;

    return (
      <Card testID={travelTestIds.detail.fromIdea}>
        <View style={styles.fromIdea}>
          <View style={styles.fromIdeaHeader}>
            <Text.BodyStrong value={t("travel.idea.fromIdea")} />
            <Button.Ghost
              inline
              label={t("travel.idea.hide")}
              onPress={vm.onHideIdeaReference}
              testID={travelTestIds.detail.fromIdeaHide}
            />
          </View>
          {estimate ? (
            <>
              <Text.BodyStrong value={estimate.totalText} />
              {derived ? (
                <Text.Caption tone="secondary" value={derived} />
              ) : null}
            </>
          ) : null}
          {model.trip.notes ? <Text.Body value={model.trip.notes} /> : null}
        </View>
      </Card>
    );
  }

  function renderIdeaEstimate() {
    if (!model) {
      return null;
    }

    const estimate = model.ideaEstimate;
    const derived = estimate
      ? [
          estimate.perDayText
            ? t("travel.idea.estimate.perDayLine", {
                amount: estimate.perDayText,
              })
            : undefined,
          estimate.isPerPerson
            ? t("travel.idea.estimate.perPersonLine", {
                amount: estimate.perPersonText,
                count: model.travelerCount,
              })
            : t("travel.idea.estimate.hintPerPerson", {
                amount: estimate.perPersonText,
              }),
        ]
          .filter(Boolean)
          .join(" · ")
      : undefined;

    return (
      <Card testID={travelTestIds.detail.estimate}>
        <View style={styles.ideaCard}>
          <Text.Heading value={t("travel.idea.estimate.title")} />
          {estimate ? (
            <>
              <Text.Display value={estimate.totalText} />
              {derived ? <Text.Body value={derived} /> : null}
            </>
          ) : (
            <Text.Body
              tone="secondary"
              value={t("travel.idea.estimate.none")}
            />
          )}
        </View>
      </Card>
    );
  }

  function renderIdeaNote() {
    const notes = model?.trip.notes?.trim();

    if (!notes) {
      return null;
    }

    return (
      <Card testID={travelTestIds.detail.note}>
        <View style={styles.ideaCard}>
          <Text.Heading value={t("travel.idea.noteTitle")} />
          <Text.Body value={notes} />
        </View>
      </Card>
    );
  }

  function renderTravelers() {
    if (!model) {
      return null;
    }

    return (
      <Card testID={travelTestIds.detail.travelers}>
        <View style={styles.ideaColumn}>
          <View style={styles.travelersHeader}>
            <Text.Heading
              value={t("travel.detail.travelers", {
                count: vm.travelers.length,
              })}
            />
            {vm.canWrite ? (
              <Button.Ghost
                inline
                label={t("travel.detail.travelersManage")}
                onPress={vm.onManageTravelers}
                testID={travelTestIds.detail.manage}
              />
            ) : null}
          </View>
          {vm.travelers.map((traveler) => (
            <View
              key={traveler.id}
              style={styles.traveler}
              testID={travelTestIds.detail.traveler}
            >
              <Avatar name={traveler.name} size="sm" />
              <View style={styles.travelerName}>
                <Text.BodyStrong
                  value={traveler.isYou ? t("travel.form.you") : traveler.name}
                />
              </View>
              <Text.Caption tone="secondary" value={t(traveler.labelKey)} />
            </View>
          ))}
        </View>
      </Card>
    );
  }

  function renderIdeaHint() {
    return (
      <Card
        padding="md"
        testID={travelTestIds.detail.ideaHint}
        variant="dashed"
      >
        <Text.BodyStrong
          value={t(
            compact ? "travel.idea.detailHintShort" : "travel.idea.detailHint",
          )}
        />
      </Card>
    );
  }

  function renderIdeaBody() {
    if (!model) {
      return null;
    }

    const left = (
      <>
        {renderIdeaEstimate()}
        {renderIdeaNote()}
        {renderTravelers()}
      </>
    );
    const right = (
      <>
        <PlacesSection canWrite={vm.canWrite} trip={model.trip} />
        {renderIdeaHint()}
      </>
    );

    if (compact) {
      return (
        <View style={styles.ideaColumn}>
          {left}
          {right}
        </View>
      );
    }

    return (
      <View style={styles.ideaColumns}>
        <View style={styles.ideaLeft}>{left}</View>
        <View style={styles.ideaRight}>{right}</View>
      </View>
    );
  }

  function renderCards() {
    if (!model) {
      return null;
    }

    const countdown = countdownText(model.countdown, t);
    const past =
      model.status === TripStatus.DONE ||
      model.status === TripStatus.CANCELLED ||
      !model.countdown;

    return (
      <View style={styles.cards}>
        <View style={styles.card}>
          <Card testID={travelTestIds.detail.travelers}>
            <View style={styles.travelersHeader}>
              <Text.Heading
                value={t("travel.detail.travelers", {
                  count: vm.travelers.length,
                })}
              />
              {vm.canWrite ? (
                <Button.Ghost
                  inline
                  label={t("travel.detail.travelersManage")}
                  onPress={vm.onManageTravelers}
                  testID={travelTestIds.detail.manage}
                />
              ) : null}
            </View>
            {vm.travelers.map((traveler) => (
              <View
                key={traveler.id}
                style={styles.traveler}
                testID={travelTestIds.detail.traveler}
              >
                <Avatar name={traveler.name} size="sm" />
                <View style={styles.travelerName}>
                  <Text.BodyStrong
                    value={
                      traveler.isYou ? t("travel.form.you") : traveler.name
                    }
                  />
                </View>
                <Text.Caption tone="secondary" value={t(traveler.labelKey)} />
              </View>
            ))}
          </Card>
        </View>
        <View style={styles.card}>
          <Card testID={travelTestIds.detail.countdown}>
            <View style={styles.countdown}>
              <Text.Overline value={t("travel.countdown.label")} />
              <Text.Display value={past ? model.dateLine : countdown} />
              <Text.Caption
                tone="secondary"
                value={t("travel.detail.returnOn", {
                  end: model.endLabel,
                  start: model.startLabel,
                })}
              />
            </View>
          </Card>
        </View>
      </View>
    );
  }

  function renderBody() {
    if (vm.isLoading) {
      return <Skeleton.Card testID={travelTestIds.detail.loading} />;
    }
    if (vm.errorKey) {
      return (
        <ErrorState
          message={t(vm.errorKey)}
          onRetry={vm.onRetry}
          retryLabel={t("common.actions.tryAgain")}
          testID={travelTestIds.detail.error}
        />
      );
    }
    if (!model) {
      return (
        <EmptyState
          icon="airplane"
          message={t("travel.detail.notFound")}
          title={t("travel.detail.error")}
        />
      );
    }

    return (
      <>
        {model.readOnly ? (
          <ReadOnlyNotice
            message={t("travel.detail.archived")}
            testID={travelTestIds.detail.archived}
          />
        ) : null}
        {model.isIdea ? (
          <>
            {renderIdeaHeader()}
            {renderIdeaBody()}
          </>
        ) : (
          <>
            {renderBanner()}
            {renderHeader()}
            {renderPlannedReference()}
            {vm.travelMode.visible ? (
              <SwitchRow
                hint={t(
                  vm.travelMode.enabled
                    ? "travel.mode.onForYou"
                    : "travel.mode.offForYou",
                )}
                label={t("travel.mode.title")}
                onToggle={vm.onTravelModeToggle}
                testID={travelTestIds.detail.modeSwitch}
                value={vm.travelMode.enabled}
              />
            ) : null}
            <ClosingSection trip={model.trip} />
            <WeatherDayLines trip={model.trip} />
            <DaySection
              canWrite={vm.canWrite}
              onSelectDate={vm.onDateFilterChange}
              selectedDate={vm.dateFilter}
              trip={model.trip}
            />
            <WeatherSection trip={model.trip} />
            <BookingsSection canWrite={vm.canWrite} trip={model.trip} />
            <ChecklistSection canWrite={vm.canWrite} trip={model.trip} />
            <PackingSection canWrite={vm.canWrite} trip={model.trip} />
            <ItinerarySection canWrite={vm.canWrite} trip={model.trip} />
            <SavingsSection canWrite={vm.canWrite} trip={model.trip} />
            <BudgetSection
              canWrite={vm.canWrite}
              onSelect={vm.onBudgetFilterChange}
              selectedId={vm.budgetFilter?.id}
              trip={model.trip}
            />
            <CurrencySection canWrite={vm.canWrite} trip={model.trip} />
            <ExpensesSection
              budgetFilter={vm.budgetFilter}
              canWrite={vm.canWrite}
              dateFilter={vm.dateFilter}
              onClearDateFilter={() => vm.onDateFilterChange(undefined)}
              onClearFilter={() => vm.onBudgetFilterChange(undefined)}
              onClearPhaseFilter={() => vm.onPhaseFilterChange(undefined)}
              phaseFilter={vm.phaseFilter}
              trip={model.trip}
            />
            <TripSplitSection canWrite={vm.canWrite} trip={model.trip} />
            {renderCards()}
            <PlacesSection canWrite={vm.canWrite} trip={model.trip} />
          </>
        )}
      </>
    );
  }

  const blockersMessage = vm.blockers
    ? t("travel.idea.blockers.body", {
        items: vm.blockers
          .map((blocker) =>
            t(ideaBlockerLabelKey(blocker), { count: blocker.count }),
          )
          .join(", "),
      })
    : "";
  const stickyPlan =
    compact && model?.isIdea && vm.canWrite ? (
      <View style={styles.stickyBar}>
        <Button.Primary
          fullWidth
          label={t("travel.idea.plan.title")}
          onPress={vm.onPlanTrip}
          size="lg"
          testID={travelTestIds.detail.planTrip}
        />
      </View>
    ) : undefined;

  return (
    <Screen overlay={stickyPlan} scroll testID={travelTestIds.detail.screen}>
      <View
        style={[
          styles.screen,
          stickyPlan ? styles.screenWithSticky : undefined,
        ]}
      >
        <Button.Ghost
          icon="chevron-left"
          inline
          label={t("travel.detail.back")}
          onPress={vm.onBack}
          testID={travelTestIds.detail.back}
        />
        {renderBody()}
      </View>
      <Toast
        message={t("travel.mode.startedToast")}
        onHide={vm.onModeToastHide}
        testID={travelTestIds.detail.modeToast}
        visible={vm.modeToastOpen}
      />
      <ConfirmDialog
        cancelLabel={t("travel.detail.cancelKeep")}
        closeLabel={t("common.actions.close")}
        confirmLabel={t("travel.detail.cancelConfirm")}
        loading={vm.isWorking}
        message={t("travel.detail.cancelBody", { name: model?.name ?? "" })}
        onCancel={vm.onConfirmClose}
        onConfirm={vm.onConfirmCancel}
        testID={travelTestIds.detail.cancelConfirm}
        title={t("travel.detail.cancelTitle")}
        visible={vm.confirm === "cancel"}
      />
      <ConfirmDialog
        cancelLabel={t("travel.idea.backConfirm.cancel")}
        closeLabel={t("common.actions.close")}
        confirmLabel={t("travel.idea.backConfirm.action")}
        loading={vm.isWorking}
        message={t("travel.idea.backConfirm.body", {
          name: model?.name ?? "",
        })}
        onCancel={vm.onConfirmClose}
        onConfirm={vm.onConfirmBackToIdea}
        testID={travelTestIds.detail.backToIdeaConfirm}
        title={t("travel.idea.backConfirm.title")}
        visible={vm.confirm === "backToIdea"}
      />
      <ConfirmDialog
        cancelLabel={t("travel.delete.cancel")}
        closeLabel={t("common.actions.close")}
        confirmLabel={t("travel.delete.confirm")}
        loading={vm.isWorking}
        message={[
          t("travel.delete.body", { name: model?.name ?? "" }),
          vm.linkedCount > 0
            ? t(pluralKey("travel.delete.linked", vm.linkedCount), {
                count: vm.linkedCount,
              })
            : "",
        ]
          .filter(Boolean)
          .join(" ")}
        onCancel={vm.onConfirmClose}
        onConfirm={vm.onConfirmDelete}
        testID={travelTestIds.detail.deleteConfirm}
        title={t("travel.delete.title")}
        visible={vm.confirm === "delete"}
      />
      <BottomSheet
        closeLabel={t("common.actions.close")}
        footer={
          <Button.Primary
            fullWidth
            label={t("travel.idea.blockers.ok")}
            onPress={vm.onBlockersClose}
            size="lg"
            testID={`${travelTestIds.detail.ideaBlockers}-ok`}
          />
        }
        onClose={vm.onBlockersClose}
        testID={travelTestIds.detail.ideaBlockers}
        title={t("travel.idea.blockers.title")}
        visible={!!vm.blockers && vm.blockers.length > 0}
      >
        <Text.Body tone="secondary" value={blockersMessage} />
      </BottomSheet>
    </Screen>
  );
}

export default Wide;

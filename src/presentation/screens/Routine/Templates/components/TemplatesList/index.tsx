import { View } from "react-native";

import { Card, ConfirmDialog, TemplateCard, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import RoutineMenu from "@screens/Routine/components/RoutineMenu";
import { TemplatesVM } from "@screens/Routine/Templates/hooks";
import { TemplateCardUI } from "@screens/Routine/Templates/models/TemplatesUIModel";
import styles from "@screens/Routine/Templates/styles";
import routineTestIds from "@screens/Routine/testIds";

export interface TemplatesListProps {
  /** `wide` is the grid of the web (3 columns, fewer on a narrow window); `compact` the phone list */
  layout: "compact" | "wide";
  vm: TemplatesVM;
}

const ids = routineTestIds.templates;

// The sections of the Templates screen: one per group of presets ("House · from the app") and "Your templates" with the
// dashed "Save as template" card.
function cellStyle(layout: TemplatesListProps["layout"]) {
  return layout === "compact" ? undefined : styles.card;
}

function TemplatesList({ layout, vm }: TemplatesListProps) {
  const { t } = useTranslation();
  const model = vm.model;
  const compact = layout === "compact";
  const cell = cellStyle(layout);
  const mineEmpty = (model?.mine.length ?? 0) === 0;

  if (!model) {
    return null;
  }

  function card(item: TemplateCardUI) {
    if (item.isPreset) {
      return (
        <View key={item.id} style={cell}>
          <TemplateCard
            color={item.tileColor}
            icon={item.icon}
            meta={item.meta}
            name={item.name}
            onUse={() => vm.onUse(item)}
            preview={item.preview}
            testID={ids.card(item.testKey)}
            tint={item.tint}
            useLabel={t("routines.templates.use")}
            useTestID={ids.use(item.testKey)}
            variant={compact ? "tap" : "grid"}
          />
        </View>
      );
    }

    return (
      <View key={item.id} style={cell}>
        <TemplateCard
          color={item.tileColor}
          icon={item.icon}
          menu={(anchor) => (
            <RoutineMenu
              anchor={anchor}
              closeLabel={t("common.actions.close")}
              items={vm.menuItems(item)}
              onClose={vm.onMenuClose}
              title={item.name}
              variant="task"
              visible={vm.menuFor === item.id}
            />
          )}
          menuLabel={t("routines.templates.menuLabel", { name: item.name })}
          menuTestID={ids.menu(item.id)}
          meta={item.meta}
          name={item.name}
          onMenu={() => vm.onMenu(item.id)}
          onUse={() => vm.onUse(item)}
          preview={item.preview}
          testID={ids.card(item.testKey)}
          tint={item.tint}
          useLabel={t("routines.templates.use")}
          useTestID={ids.use(item.testKey)}
          variant={compact ? "row" : "grid"}
        />
      </View>
    );
  }

  function mine() {
    const dashed = (
      <View key="dashed" style={cell}>
        <Card
          borderWidth={1.5}
          cornerRadius={18}
          customStyles={styles.dashed}
          testID={mineEmpty ? ids.mineEmpty : ids.saveCard}
          variant="dashed"
        >
          <Text.Body
            size={14}
            value={t("routines.templates.saveTitle")}
            weight="800"
          />
          <Text.Caption
            lineHeight={19}
            size={13}
            tone="secondary"
            value={t("routines.templates.saveHint")}
            weight="600"
          />
        </Card>
      </View>
    );

    return (
      <View style={styles.section}>
        {compact ? (
          <Text.Caption
            size={13}
            tone="secondary"
            value={t("routines.templates.yours")}
            weight="800"
          />
        ) : (
          <View style={styles.sectionHead}>
            <View style={styles.grow}>
              <Text.Heading
                accessibilityRole="header"
                size={16}
                value={t("routines.templates.yours")}
                weight="800"
              />
            </View>
            <Text.Caption
              size={12}
              tone="secondary"
              value={t("routines.templates.yoursHint")}
              weight="700"
            />
          </View>
        )}
        <View style={compact ? styles.compactBody : styles.cards}>
          {model?.mine.map(card)}
          {dashed}
        </View>
      </View>
    );
  }

  return (
    <>
      {compact && model.showMine ? mine() : null}
      {model.showApp
        ? model.sections.map((section) => (
            <View key={section.key} style={styles.section}>
              {compact ? (
                <Text.Caption
                  size={13}
                  tone="secondary"
                  value={`${section.title} · ${t("routines.templates.fromApp")}`}
                  weight="800"
                />
              ) : (
                <View style={styles.sectionHead}>
                  <Text.Heading
                    accessibilityRole="header"
                    size={16}
                    value={section.title}
                    weight="800"
                  />
                  <Text.Caption
                    size={12}
                    tone="secondary"
                    value={t("routines.templates.fromApp")}
                    weight="700"
                  />
                </View>
              )}
              <View style={compact ? styles.compactBody : styles.cards}>
                {section.cards.map(card)}
              </View>
            </View>
          ))
        : null}
      {!compact && model.showMine ? mine() : null}
      <ConfirmDialog
        cancelLabel={t("common.actions.cancel")}
        closeLabel={t("common.actions.close")}
        confirmLabel={t("routines.templates.delete")}
        loading={vm.isDeleting}
        message={
          vm.actionError
            ? t(vm.actionError)
            : t("routines.templates.deleteConfirm", {
                name: vm.deleting?.name ?? "",
              })
        }
        onCancel={vm.onDeleteCancel}
        onConfirm={vm.onDeleteConfirm}
        testID={ids.deleteConfirm}
        title={t("routines.templates.delete")}
        visible={vm.deleting !== null}
      />
    </>
  );
}

export default TemplatesList;

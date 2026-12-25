import { ReactNode, useRef, useState } from "react";
import { PanResponder, View } from "react-native";

import Icon from "@components/Icon";
import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

import { moveIndex, moveItem } from "./moveIndex";
import { useReorderStyles } from "./styles";

export interface ReorderListLabels<T> {
  down: (item: T) => string;
  /** Spoken by the drag handle */
  drag?: string;
  remove?: (item: T) => string;
  up: (item: T) => string;
}

export interface ReorderListProps<T> {
  /** Phone rows are taller (52 against 48) and their buttons reach 44 px */
  compact?: boolean;
  getKey: (item: T) => string;
  items: T[];
  /** Ids of a row: `<id>`, `<id>.up`, `<id>.down`, `<id>.remove` */
  itemTestID?: (item: T) => string;
  labels: ReorderListLabels<T>;
  onChange: (items: T[]) => void;
  onRemove?: (item: T) => void;
  renderItem: (item: T, index: number) => ReactNode;
  /** The up and down buttons (keyboard users, spec 175); the phone drags only */
  showArrows?: boolean;
  testID?: string;
  /** Spec 185 `rows` (artboard "Web · Cômodos"): one bordered box with a line between the rows, a 16 px grip and no number */
  variant?: "default" | "rows";
}

export { moveIndex, moveItem };

interface RowProps<T> {
  item: T;
  list: ReorderListProps<T>;
  position: number;
  showArrows: boolean;
}

// Spec 175: an ordered list the user reorders by dragging the handle or with the up and down buttons, and removes
// rows from. The drag moves a row by whole row heights and commits on release.
function ReorderList<T>(props: ReorderListProps<T>) {
  const { styles } = useReorderStyles(
    !!props.compact,
    props.variant === "rows",
  );
  const showArrows = props.showArrows ?? true;

  return (
    <View style={styles.list} testID={props.testID}>
      {props.items.map((item, index) => (
        <Row
          item={item}
          key={props.getKey(item)}
          list={props}
          position={index}
          showArrows={showArrows}
        />
      ))}
    </View>
  );
}

function Row<T>({ item, list, position, showArrows }: RowProps<T>) {
  const { colors, sizes } = useKitTheme();
  const grouped = list.variant === "rows";
  const { rowHeight, styles } = useReorderStyles(!!list.compact, grouped);
  const iconSize = grouped ? sizes.iconSm : sizes.iconMd;
  const { items, labels, onChange, onRemove } = list;
  const id = list.itemTestID?.(item);
  const [dragging, setDragging] = useState(false);
  // The latest list and position, read by the responder created once.
  const latest = useRef({ items, onChange, position, rowHeight });

  latest.current = { items, onChange, position, rowHeight };

  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => setDragging(true),
      onPanResponderRelease: (_event, gesture) => {
        const current = latest.current;
        const rows = Math.round(gesture.dy / current.rowHeight);
        const to = moveIndex(current.position, rows, current.items.length);

        setDragging(false);
        current.onChange(moveItem(current.items, current.position, to));
      },
      onPanResponderTerminate: () => setDragging(false),
      onStartShouldSetPanResponder: () => true,
    }),
  ).current;

  function move(by: number) {
    onChange(moveItem(items, position, moveIndex(position, by, items.length)));
  }

  return (
    <View
      style={[
        styles.row,
        grouped && position > 0 ? styles.rowSeparated : null,
        dragging ? styles.dragging : null,
      ]}
      testID={id}
    >
      <View
        accessibilityLabel={labels.drag}
        accessible={!!labels.drag}
        nativeID={id && `${id}.handle`}
        style={styles.handle}
        testID={id && `${id}.handle`}
        {...pan.panHandlers}
      >
        <Icon
          color={colors.textSecondary}
          name={grouped ? "drag" : "drag-vertical"}
          size={iconSize}
        />
      </View>
      {grouped ? null : (
        <View style={styles.number}>
          <Text.BodyStrong
            align="center"
            color={colors.textSecondary}
            value={String(position + 1)}
          />
        </View>
      )}
      <View style={styles.slot}>{list.renderItem(item, position)}</View>
      {showArrows ? (
        <>
          <Touchable
            accessibilityLabel={labels.up(item)}
            accessibilityRole="button"
            disabled={position === 0}
            minTouchTarget={false}
            onPress={() => move(-1)}
            style={styles.button}
            testID={id && `${id}.up`}
          >
            <Icon color={colors.textPrimary} name="arrow-up" size={iconSize} />
          </Touchable>
          <Touchable
            accessibilityLabel={labels.down(item)}
            accessibilityRole="button"
            disabled={position === items.length - 1}
            minTouchTarget={false}
            onPress={() => move(1)}
            style={styles.button}
            testID={id && `${id}.down`}
          >
            <Icon
              color={colors.textPrimary}
              name="arrow-down"
              size={iconSize}
            />
          </Touchable>
        </>
      ) : null}
      {onRemove && labels.remove ? (
        <Touchable
          accessibilityLabel={labels.remove(item)}
          accessibilityRole="button"
          minTouchTarget={false}
          onPress={() => onRemove(item)}
          style={styles.button}
          testID={id && `${id}.remove`}
        >
          <Icon color={colors.expense} name="close" size={sizes.iconMd} />
        </Touchable>
      ) : null}
    </View>
  );
}

export default ReorderList;

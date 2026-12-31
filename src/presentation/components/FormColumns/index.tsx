import { Ref } from "react";
import { ScrollView, View } from "react-native";

import { useSheetLayout } from "@components/BottomSheet/SheetLayoutContext";

import useStyles from "./styles";

export interface FormColumnsProps {
  // Spec 185 (artboards "Web · Tarefa", "Web · Cômodos", "Marcar feita"): two columns `columnGap` px apart (36 by default) with no
  // line between them; the proportion comes from `leftFlex` and `rightFlex` (1.3fr 1fr on the Rooms dialog)
  columnGap?: number;
  // Gap of the single stack (compact / dialog); defaults to the form's `md`.
  compactGap?: "lg" | "md";
  left: React.ReactNode;
  leftFlex?: number;
  leftPaneTestID?: string;
  // Fluid sheet only: lets the screen scroll the left pane (spec 048 FR 29).
  leftScrollRef?: Ref<ScrollView>;
  leftWidth?: number;
  // Spec 170, fluid sheet only: a third pane between left and right (its own scroll, `middleFlex` proportion). Without
  // a fluid sheet the pane is not drawn: the caller puts the same content in `right`.
  middle?: React.ReactNode;
  middleFlex?: number;
  plain?: boolean;
  right: React.ReactNode;
  // Fluid sheet only (spec 048 FR 28): the proportion of the panes and their test ids.
  rightFlex?: number;
  rightPaneTestID?: string;
  // Only used to derive `${testID}-column-left` / `-column-right`.
  testID?: string;
}

// Two columns inside a wide `form` BottomSheet, one vertical stack everywhere
// else. The tree is identical in both modes so inputs keep focus and state.
const PLAIN_GAP = 36;

function FormColumns(props: FormColumnsProps) {
  const { columns, fluid } = useSheetLayout();
  const styles = useStyles(
    columns,
    props.leftWidth,
    props.compactGap,
    {
      fluid,
      leftFlex: props.leftFlex,
      middleFlex: props.middleFlex,
      rightFlex: props.rightFlex,
    },
    props.plain ? { gap: props.columnGap ?? PLAIN_GAP } : false,
  );
  const { testID } = props;

  // Spec 048 FR 28: the left pane scrolls; the right one stays in view and scrolls only when it is taller.
  if (fluid) {
    return (
      <View style={styles.fluidRoot}>
        <ScrollView
          contentContainerStyle={styles.fluidContent}
          keyboardShouldPersistTaps="handled"
          ref={props.leftScrollRef}
          showsVerticalScrollIndicator={false}
          style={styles.fluidLeft}
          testID={props.leftPaneTestID}
        >
          <View testID={testID && `${testID}-column-left`}>{props.left}</View>
        </ScrollView>
        {props.middle ? (
          <ScrollView
            contentContainerStyle={styles.fluidContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            style={styles.fluidMiddle}
            testID={testID && `${testID}-column-middle`}
          >
            {props.middle}
          </ScrollView>
        ) : null}
        <ScrollView
          contentContainerStyle={styles.fluidContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          style={styles.fluidRight}
          testID={props.rightPaneTestID}
        >
          <View testID={testID && `${testID}-column-right`}>{props.right}</View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <View style={styles.left} testID={testID && `${testID}-column-left`}>
        {props.left}
      </View>
      <View style={styles.right} testID={testID && `${testID}-column-right`}>
        {props.right}
      </View>
    </View>
  );
}

export default FormColumns;

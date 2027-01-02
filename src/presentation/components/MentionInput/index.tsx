import { useState } from "react";
import { StyleSheet, View } from "react-native";

import Button from "@components/Button";
import Text from "@components/Text";
import TextField from "@components/TextField";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";
import {
  bodyToDisplay,
  displayToBody,
  insertMention,
  visibleLength,
} from "@domain/services/routine/routineCommentText";

export interface MentionInputProps {
  /** "N / 500" */
  counterLabel: (count: number) => string;
  disabled?: boolean;
  error?: string;
  formerLabel: string;
  helper?: string;
  label: string;
  maxLength: number;
  /** The viewer is never listed */
  meId: string;
  /** Accepted members for the picker; absent = no mentions (a personal routine): plain text, no button, no list */
  members?: { id: string; name: string }[];
  /** "@ Mention" */
  mentionLabel: string;
  minLines?: number;
  /** User id -> name of every token the text can hold (a former member is `null`) */
  names?: Record<string, null | string>;
  /** The body in token form: `@{userId}` */
  onChange: (value: string) => void;
  placeholder?: string;
  testID: string;
  value: string;
}

// The "@" typed at the end of the text, with the part of a name after it.
const TYPED = /(^|\s)@([^\s@]*)$/;

// Spec 190 FR 6 (artboard "Comentar"): the text field of a comment with @mentions of the family. The field shows "@Name"
// and the value holds `@{userId}`; typing "@" (or the "@ Mention" button) lists the members except the viewer, and a
// pick writes the mention. The counter counts what is shown (a mention is "@" + the name).
function MentionInput(props: MentionInputProps) {
  const { colors, spacing } = useKitTheme();
  const [listOpen, setListOpen] = useState(false);
  const picker = (props.members ?? []).filter(
    (member) => member.id !== props.meId,
  );
  const names = {
    ...Object.fromEntries(
      (props.members ?? []).map((member) => [member.id, member.name]),
    ),
    ...props.names,
  };
  const display = bodyToDisplay(props.value, names, props.formerLabel);
  const typed = picker.length > 0 ? TYPED.exec(display) : null;
  const query = typed ? typed[2].toLowerCase() : "";
  const options = picker.filter(
    (member) =>
      (typed !== null || listOpen) && member.name.toLowerCase().includes(query),
  );
  const open = options.length > 0 && (typed !== null || listOpen);
  const count = visibleLength(props.value, names, props.formerLabel);
  const styles = StyleSheet.create({
    footer: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
    list: { gap: 2 },
    menu: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: 12,
      borderWidth: 1,
      gap: 2,
      padding: 6,
    },
    option: {
      alignItems: "center",
      borderRadius: 8,
      flexDirection: "row",
      minHeight: 44,
      paddingHorizontal: 10,
    },
    root: { gap: spacing.xs },
  });

  function change(next: string) {
    const clipped =
      Array.from(next).length > props.maxLength
        ? Array.from(next).slice(0, props.maxLength).join("")
        : next;

    props.onChange(
      displayToBody({
        display: clipped,
        formerLabel: props.formerLabel,
        names,
        previousBody: props.value,
      }),
    );
  }

  function pick(member: { id: string; name: string }) {
    const base =
      typed === null && display !== "" && !/\s$/.test(display)
        ? `${display} `
        : display;
    const inserted = insertMention(base, base.length, member);

    setListOpen(false);
    props.onChange(
      displayToBody({
        added: [member],
        display: inserted.text,
        formerLabel: props.formerLabel,
        names,
        previousBody: props.value,
      }),
    );
  }

  return (
    <View style={styles.root}>
      {open ? (
        <View style={styles.menu} testID={`${props.testID}.options`}>
          {options.map((member) => (
            <Touchable
              accessibilityLabel={member.name}
              accessibilityRole="button"
              key={member.id}
              minTouchTarget={false}
              onPress={() => pick(member)}
              style={styles.option}
              testID={`${props.testID}.option.${member.id}`}
            >
              <Text.BodyStrong value={member.name} />
            </Touchable>
          ))}
        </View>
      ) : null}
      <TextField
        counter={props.counterLabel(count)}
        disabled={props.disabled}
        error={props.error}
        helper={props.helper}
        label={props.label}
        maxLength={undefined}
        minLines={props.minLines ?? 3}
        multiline
        onChangeText={change}
        placeholder={props.placeholder}
        testID={props.testID}
        value={display}
      />
      {picker.length > 0 ? (
        <View style={styles.footer}>
          <Button.Outline
            disabled={props.disabled}
            label={props.mentionLabel}
            onPress={() => setListOpen((current) => !current)}
            size="dialog"
            strong
            testID={`${props.testID}.mention`}
          />
        </View>
      ) : null}
    </View>
  );
}

export default MentionInput;

import { View } from "react-native";

import {
  Button,
  ColorSwatchGroup,
  StatusBanner,
  Text,
  TextField,
} from "@components";
import { ROUTINE_ROOM_NAME_MAX } from "@domain/entities/routine/RoutineRoomEntities";
import { useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import RoutineIconPicker from "@screens/Routine/components/RoutineIconPicker";
import routineTestIds from "@screens/Routine/testIds";

import { roomColorOptions, RoomFormState } from "../models/roomForm";

export interface RoomFormProps {
  busy: boolean;
  editing: boolean;
  error?: TranslationKeys;
  form: RoomFormState;
  limitReached: boolean;
  nameError?: string;
  onCancel: () => void;
  onColorChange: (color: string) => void;
  onIconChange: (icon: string) => void;
  onNameChange: (name: string) => void;
  onSubmit: () => void;
}

const ids = routineTestIds.rooms;

// Spec 185 FR 3 (artboard "Web · Cômodos"): "New room" / "Edit room": name (up to 40, no repeat in the owner), the color
// swatches (the six seed colors, then the routine palette), the icon search and the submit button.
function RoomForm(props: RoomFormProps) {
  const { t } = useTranslation();

  return (
    <View style={{ gap: 16 }} testID={ids.form}>
      <Text.Body
        size={15}
        testID={ids.formTitle}
        value={t(
          props.editing
            ? "routines.rooms.editTitle"
            : "routines.rooms.newTitle",
        )}
        weight="800"
      />
      <TextField
        error={props.nameError}
        helper={t("routines.rooms.nameHint")}
        label={t("routines.rooms.name")}
        maxLength={ROUTINE_ROOM_NAME_MAX}
        onChangeText={props.onNameChange}
        testID={ids.name}
        value={props.form.name}
      />
      <ColorSwatchGroup
        label={t("routines.rooms.colorLabel")}
        onChange={props.onColorChange}
        options={roomColorOptions(t)}
        swatchTestID={ids.swatch}
        value={props.form.swatch}
        variant="room"
      />
      <View testID={ids.icon}>
        <RoutineIconPicker
          onSelect={props.onIconChange}
          selected={props.form.icon}
        />
      </View>
      {props.limitReached ? (
        <StatusBanner message={t("routines.rooms.limit")} testID={ids.limit} />
      ) : null}
      {props.error ? (
        <Text.Caption
          testID={ids.formError}
          tone="expense"
          value={t(props.error)}
        />
      ) : null}
      <Button.Primary
        disabled={props.limitReached}
        fullWidth
        label={t(props.editing ? "routines.rooms.save" : "routines.rooms.add")}
        loading={props.busy}
        onPress={props.onSubmit}
        size="footer"
        strong
        testID={ids.submit}
      />
      {props.editing ? (
        <Button.Ghost
          inline
          label={t("routines.rooms.cancelEdit")}
          onPress={props.onCancel}
          testID={ids.cancelEdit}
        />
      ) : null}
    </View>
  );
}

export default RoomForm;

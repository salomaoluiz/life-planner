import { View } from "react-native";

import { Button, ColorDot, RoomChip, SelectField, Text } from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

import { RoomChoice } from "../models/taskFormRoomModel";

export interface RoomFieldProps {
  choices: RoomChoice[];
  onChange: (roomId: null | string) => void;
  onManage: () => void;
  // The phone shows a picker row (dot and name); web and tablet show the chips.
  phone: boolean;
  value: null | string;
}

const ids = routineTestIds.taskForm;
const NONE = "NONE";

// Spec 185 FR 5 (artboards "Web · Tarefa", "Celular · Tarefa"): "Room (optional)": the rooms of the routine's owner as chips (a
// picker row on the phone) and the "Manage rooms" link.
function RoomField(props: RoomFieldProps) {
  const { t } = useTranslation();
  const { colors } = useKitTheme();
  const label = t("routines.task.room.label");
  const manage = (
    <Button.Ghost
      inline
      label={t("routines.task.room.manage")}
      onPress={props.onManage}
      size="adjust"
      strong
      testID={ids.manageRooms}
    />
  );

  if (props.phone) {
    return (
      <View style={{ gap: 6 }}>
        <SelectField
          closeLabel={t("common.actions.close")}
          label={label}
          onChange={(value) => props.onChange(value === NONE ? null : value)}
          options={props.choices.map((choice) => ({
            label: choice.label,
            leading: choice.swatch ? (
              <ColorDot color={choice.swatch} shape="circle" size={10} />
            ) : undefined,
            value: choice.id ?? NONE,
          }))}
          sheetTitle={label}
          testID={ids.room}
          value={props.value ?? NONE}
        />
        {manage}
      </View>
    );
  }

  return (
    <View style={{ gap: 6 }}>
      <Text.Caption
        color={colors.textPrimary}
        size={13}
        value={label}
        weight="800"
      />
      <View
        style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}
        testID={ids.room}
      >
        {props.choices.map((choice) => (
          <RoomChip
            color={choice.swatch}
            key={choice.id ?? NONE}
            label={choice.label}
            onPress={() => props.onChange(choice.id)}
            selected={choice.id === props.value}
            size="form"
            testID={ids.roomOption(choice.id ?? NONE)}
          />
        ))}
      </View>
      {manage}
    </View>
  );
}

export default RoomField;

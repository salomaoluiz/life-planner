import { View } from "react-native";

import { Button, ReorderList, RoomTile, Text } from "@components";
import { RoutineRoom } from "@domain/entities/routine/RoutineRoomEntities";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

export interface RoomListProps {
  compact: boolean;
  onDelete: (id: string) => void;
  onEdit: (id: string) => void;
  onReorder: (rooms: RoomListRow[]) => void;
  readOnly: boolean;
  rooms: RoomListRow[];
}

export interface RoomListRow extends RoutineRoom {
  countText: string;
}

const ids = routineTestIds.rooms;

// "rooms.move.<id>" is the id of a row of the kit list: the arrows add `.up` and `.down`, the grip `.handle`.
function moveRowId(id: string): string {
  return ids.moveUp(id).replace(/\.up$/, "");
}

// Spec 185 FR 3 (artboard "Web · Cômodos"): the rooms of the owner, a grip to drag, the tinted tile, the name with its task
// count, Edit and Delete; the arrows are the keyboard way to reorder ("Move up / down").
function RoomList(props: RoomListProps) {
  const { t } = useTranslation();

  return (
    <View testID={ids.list}>
      <ReorderList
        compact={props.compact}
        getKey={(room: RoomListRow) => room.id}
        items={props.rooms}
        itemTestID={(room: RoomListRow) => moveRowId(room.id)}
        labels={{
          down: (room) => t("routines.rooms.moveDown", { name: room.name }),
          drag: undefined,
          up: (room) => t("routines.rooms.moveUp", { name: room.name }),
        }}
        onChange={props.onReorder}
        renderItem={(room: RoomListRow) => (
          <View
            style={{ alignItems: "center", flexDirection: "row", gap: 12 }}
            testID={ids.row(room.id)}
          >
            <RoomTile color={room.color} size={36} />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text.Body size={14} value={room.name} weight="800" />
              <Text.Caption
                size={12}
                testID={ids.count(room.id)}
                tone="secondary"
                value={room.countText}
                weight="700"
              />
            </View>
            {props.readOnly ? null : (
              <>
                <Button.Outline
                  accessibilityLabel={`${t("routines.rooms.edit")} ${room.name}`}
                  label={t("routines.rooms.edit")}
                  onPress={() => props.onEdit(room.id)}
                  size="adjust"
                  strong
                  testID={ids.edit(room.id)}
                />
                <Button.Outline
                  accessibilityLabel={`${t("routines.rooms.delete")} ${room.name}`}
                  label={t("routines.rooms.delete")}
                  onPress={() => props.onDelete(room.id)}
                  size="adjust"
                  strong
                  testID={ids.delete(room.id)}
                  tone="expense"
                />
              </>
            )}
          </View>
        )}
        showArrows={!props.readOnly}
        variant="rows"
      />
    </View>
  );
}

export default RoomList;

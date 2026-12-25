import {
  ROUTINE_ROOM_LIMIT,
  ROUTINE_ROOM_NAME_MAX,
  RoutineRoom,
} from "@domain/entities/routine/RoutineRoomEntities";
import { CATEGORY_COLORS } from "@presentation/constants/categoryColors";
import {
  DEFAULT_ROOM_COLOR,
  DEFAULT_ROOM_ICON,
  ROOM_SEED_COLORS,
} from "@presentation/constants/roomAppearance";
import { TranslationKeys } from "@presentation/i18n/types";

export interface RoomFormState {
  icon: string;
  name: string;
  // The hex of the chosen swatch.
  swatch: string;
}

export function defaultRoomForm(): RoomFormState {
  return {
    icon: DEFAULT_ROOM_ICON,
    name: "",
    swatch: DEFAULT_ROOM_COLOR,
  };
}

export function fromRoom(room: RoutineRoom): RoomFormState {
  return { icon: room.icon, name: room.name, swatch: room.color };
}

export function isRoomLimitReached(roomCount: number): boolean {
  return roomCount >= ROUTINE_ROOM_LIMIT;
}

// Spec 185 FR 3: 1-40 characters once trimmed.
export function isRoomNameValid(name: string): boolean {
  const trimmed = name.trim();

  return trimmed.length >= 1 && trimmed.length <= ROUTINE_ROOM_NAME_MAX;
}

// The full id list after moving `id` one place up (-1) or down (1); the same list at the ends.
export function moveRoomId(ids: string[], id: string, by: -1 | 1): string[] {
  const from = ids.indexOf(id);
  const to = from + by;

  if (from < 0 || to < 0 || to >= ids.length) {
    return ids;
  }

  const next = [...ids];
  next.splice(from, 1);
  next.splice(to, 0, id);

  return next;
}

// The six seed colors first, then the palette of the other routine forms (173), without repeating a hex.
export function roomColorOptions(
  t: (key: TranslationKeys) => string,
): { label: string; value: string }[] {
  const seeds = ROOM_SEED_COLORS.map((seed) => ({
    label: t(`routines.rooms.colorName.${seed.key}` as TranslationKeys),
    value: seed.value,
  }));
  const known = new Set(seeds.map((seed) => seed.value.toLowerCase()));
  const palette = CATEGORY_COLORS.filter(
    (item) => !known.has(item.value.toLowerCase()),
  ).map((item) => ({ label: t(item.labelKey), value: item.value }));

  return [...seeds, ...palette];
}

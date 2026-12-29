import { OwnerType } from "@domain/entities/user/OwnerEntity";
import useOwners from "@presentation/hooks/useOwners";
import {
  ROUTINE_SECTIONS,
  RoutineSectionItem,
} from "@screens/Routine/Layout/models/routineSections";

// Spec 176 FR 13: the sections of Routines the user can see. "Split" needs a family: it stays hidden while the owners
// load (no flicker) and for a user with no family. Every consumer of `ROUTINE_SECTIONS` (the rail, the section sheet)
// goes through this hook (`enabled: false` skips the read when another module's sections are on screen).
function useVisibleRoutineSections(
  options: { enabled?: boolean } = {},
): readonly RoutineSectionItem[] {
  const owners = useOwners({ enabled: options.enabled }).data;
  const hasFamily = (owners ?? []).some(
    (owner) => owner.type === OwnerType.FAMILY,
  );

  return ROUTINE_SECTIONS.filter((item) => !item.requiresFamily || hasFamily);
}

export default useVisibleRoutineSections;

import { RoutineSummary } from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import pluralKey from "@presentation/i18n/pluralKey";
import { Translate } from "@screens/Routine/models/routineSummary";

export interface CardContext {
  members: Map<string, { name: string; photoUrl?: string }>;
  selfId: string;
  showOwner: boolean;
  t: Translate;
}

export interface CardPerson {
  name: string;
  photoUrl?: string;
}

// Spec 173 FR 21: the card of a routine: tile, name, owner badge (more than one owner), "N tasks", the first three
// task names with "and N more", and (family routines) the people behind the assignees.
class RoutineCardUIModel {
  readonly archived: boolean;
  readonly color: string;
  readonly icon: string;
  readonly id: string;
  readonly isFamily: boolean;
  readonly name: string;
  readonly ownerName: string;
  readonly people: CardPerson[];
  readonly peopleText: string;
  readonly previewText: string;
  readonly readOnly: boolean;
  readonly showOwner: boolean;
  readonly tasksText: string;

  constructor(routine: RoutineSummary, context: CardContext) {
    const { t } = context;
    const more = routine.taskCount - routine.taskPreview.length;
    const preview = routine.taskPreview.join(", ");

    this.archived = routine.archivedAt !== null;
    this.color = routine.color;
    this.icon = routine.icon;
    this.id = routine.id;
    this.isFamily = routine.owner.type === OwnerType.FAMILY;
    this.name = routine.name;
    this.ownerName = routine.owner.name;
    this.readOnly = routine.readOnly;
    this.showOwner = context.showOwner;
    this.tasksText = t(pluralKey("routines.card.tasks", routine.taskCount), {
      count: routine.taskCount,
    });
    this.previewText =
      routine.taskCount === 0
        ? t("routines.card.noTasks")
        : [preview, more > 0 ? t("routines.card.more", { count: more }) : ""]
            .filter(Boolean)
            .join(" ");
    this.people = this.isFamily
      ? this.sortedPeople(routine.assigneeIds, context)
      : [];
    this.peopleText = peopleLine(
      this.people.map((person) => person.name),
      t,
    );
  }

  // The user first ("You"), then the others in the order of the API.
  private sortedPeople(ids: string[], context: CardContext): CardPerson[] {
    const known = ids.filter(
      (id) => id === context.selfId || context.members.has(id),
    );
    const ordered = [
      ...known.filter((id) => id === context.selfId),
      ...known.filter((id) => id !== context.selfId),
    ];

    return ordered.map((id) =>
      id === context.selfId
        ? { name: context.t("routines.card.you") }
        : (context.members.get(id) as CardPerson),
    );
  }
}

// "You and Marina": names joined for the phone, where avatars give way to text.
export function peopleLine(names: string[], t: Translate): string {
  if (names.length === 0) {
    return "";
  }

  if (names.length === 1) {
    return names[0];
  }

  if (names.length === 2) {
    return t("routines.card.peopleTwo", { first: names[0], second: names[1] });
  }

  return t("routines.card.peopleMore", {
    count: names.length - 2,
    first: names[0],
    second: names[1],
  });
}

export default RoutineCardUIModel;

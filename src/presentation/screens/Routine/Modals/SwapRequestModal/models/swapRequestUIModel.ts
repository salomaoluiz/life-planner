import {
  RoutineSwapOccurrence,
  TaskTime,
} from "@domain/entities/routine/RoutineEntities";
import { addDays } from "@domain/services/routine/routineSchedule";
import { TranslationKeys } from "@presentation/i18n/types";
import { Translate } from "@screens/Routine/models/routineSummary";
import { occurrenceWhen } from "@screens/Routine/models/swapText";

export interface SummaryInput {
  kind: "PASS" | "SWAP";
  languageTag: string;
  option: null | RoutineSwapOccurrence;
  t: Translate;
  targetFamily: boolean;
  targetName: string;
  task: { dueDate: string; name: string; time: TaskTime };
  today: string;
}

export function expiryEstimate(input: {
  languageTag: string;
  occurrences: { dueDate: string; time: TaskTime }[];
  t: Translate;
  today: string;
}): string {
  const earliest = input.occurrences
    .map((item) => overdueMoment(item.dueDate, item.time))
    .sort((a, b) => `${a.day}${a.time}`.localeCompare(`${b.day}${b.time}`))[0];

  return occurrenceWhen({
    dueDate: earliest.day,
    languageTag: input.languageTag,
    t: input.t,
    time: { kind: "EXACT", time: earliest.time },
    today: input.today,
  });
}

// The moment an occurrence becomes late (spec 177 FR 10): EXACT at its time, a period at its end, the evening and "any
// time" at the next midnight. The API computes the stored expiry; this is the estimate the modal shows before sending.
export function overdueMoment(
  dueDate: string,
  time: TaskTime,
): { day: string; time: string } {
  if (time.kind === "EXACT") {
    return { day: dueDate, time: time.time };
  }

  if (time.kind === "PERIOD" && time.period === "MORNING") {
    return { day: dueDate, time: "12:00" };
  }

  if (time.kind === "PERIOD" && time.period === "AFTERNOON") {
    return { day: dueDate, time: "18:00" };
  }

  return { day: addDays(dueDate, 1), time: "00:00" };
}

// The bullets of "What changes if they accept".
export function summaryLines(input: SummaryInput): string[] {
  const { t } = input;
  const when = occurrenceWhen({
    dueDate: input.task.dueDate,
    languageTag: input.languageTag,
    t,
    time: input.task.time,
    today: input.today,
  });
  function key(name: string) {
    return `routines.swap.modal.${name}` as TranslationKeys;
  }
  function bullet(text: string) {
    return `• ${text}`;
  }

  if (input.kind === "SWAP") {
    const theirs = input.option;

    return [
      bullet(
        t(key("swap1"), {
          name: input.targetName,
          task: input.task.name,
          when,
        }),
      ),
      ...(theirs
        ? [
            bullet(
              t(key("swap2"), {
                theirs: theirs.taskName,
                theirsWhen: occurrenceWhen({
                  dueDate: theirs.dueDate,
                  languageTag: input.languageTag,
                  t,
                  time: theirs.time,
                  today: input.today,
                }),
              }),
            ),
          ]
        : []),
      bullet(t(key("swap3"))),
    ];
  }

  if (input.targetFamily) {
    return [
      bullet(t(key("passOpen"), { task: input.task.name, when })),
      bullet(t(key("passOpen2"))),
      bullet(t(key("passOpen3"))),
    ];
  }

  return [
    bullet(
      t(key("passPerson"), {
        name: input.targetName,
        task: input.task.name,
        when,
      }),
    ),
    bullet(t(key("passPerson2"))),
    bullet(t(key("passPerson3"), { name: input.targetName })),
  ];
}

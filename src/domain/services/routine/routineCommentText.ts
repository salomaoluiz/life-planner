import {
  COMMENT_MAX_LENGTH,
  COMMENT_MAX_LINES,
  CommentInvalidReason,
  RoutineCommentPerson,
} from "@domain/entities/routine/RoutineCommentEntities";

const TOKEN = /@\{([^}]+)\}/g;

// What the composer shows for a body (the tokens rendered with the names).
export function bodyToDisplay(
  body: string,
  names: Record<string, null | string>,
  formerLabel: string,
): string {
  return renderComment(body, names, formerLabel);
}

// The pieces of a rendered comment: plain text and mentions (for the highlighted chips).
export function commentParts(
  body: string,
  names: Record<string, null | string>,
  formerLabel: string,
): { mention: boolean; text: string }[] {
  const parts: { mention: boolean; text: string }[] = [];
  let last = 0;

  for (const match of body.matchAll(TOKEN)) {
    const index = match.index ?? 0;

    if (index > last) {
      parts.push({ mention: false, text: body.slice(last, index) });
    }

    const name = names[match[1]];

    parts.push({
      mention: true,
      text: `@${typeof name === "string" ? name : formerLabel}`,
    });
    last = index + match[0].length;
  }

  if (last < body.length) {
    parts.push({ mention: false, text: body.slice(last) });
  }

  return parts;
}

// The inverse of `bodyToDisplay` after an edit: every "@Name" of the displayed text that matches a mention of the previous
// body (in order) or one of `added` becomes `@{id}` again; any other "@text" stays plain text.
export function displayToBody(input: {
  added?: RoutineCommentPerson[];
  display: string;
  formerLabel: string;
  names: Record<string, null | string>;
  previousBody: string;
}): string {
  const pool = [
    ...Array.from(input.previousBody.matchAll(TOKEN)).map((match) => match[1]),
    ...(input.added ?? []).map((person) => person.id),
  ].map((id) => {
    const name = input.names[id];

    return {
      id,
      name:
        input.added?.find((person) => person.id === id)?.name ??
        (typeof name === "string" ? name : input.formerLabel),
      used: false,
    };
  });

  if (pool.length === 0) {
    return input.display;
  }

  const names = [...new Set(pool.map((entry) => entry.name))].sort(
    (a, b) => b.length - a.length,
  );
  const pattern = new RegExp(
    `@(${names.map(escapePattern).join("|")})(?![\\p{L}\\p{N}])`,
    "gu",
  );

  return input.display.replace(pattern, (match, name: string) => {
    const entry = pool.find((item) => !item.used && item.name === name);

    if (!entry) {
      return match;
    }

    entry.used = true;

    return `@{${entry.id}}`;
  });
}

// The composer shows "@Name" where the body holds `@{id}`. `insertMention` works on the text the person sees: a typed "@"
// (with a partial name) right before the cursor is replaced by "@Name " and the cursor moves after it.
export function insertMention(
  text: string,
  cursor: number,
  user: RoutineCommentPerson,
): { cursor: number; text: string } {
  const before = text.slice(0, cursor);
  const typed = /(^|\s)@[^\s@]*$/.exec(before);
  const start = typed ? typed.index + typed[1].length : cursor;
  const inserted = `@${user.name} `;
  const next = `${text.slice(0, start)}${inserted}${text.slice(cursor)}`;

  return { cursor: start + inserted.length, text: next };
}

// The user ids of the tokens, without duplicates and in order of appearance.
export function parseMentions(body: string): string[] {
  const ids: string[] = [];

  for (const match of body.matchAll(TOKEN)) {
    if (!ids.includes(match[1])) {
      ids.push(match[1]);
    }
  }

  return ids;
}

// The "push para ..." hint (family only): the mentioned members and the owner, never the viewer.
export function pushNames(input: {
  meId: string;
  members: RoutineCommentPerson[];
  mentions: string[];
  ownerUserId?: string;
}): string[] {
  const ids = [...input.mentions];

  if (input.ownerUserId && !ids.includes(input.ownerUserId)) {
    ids.push(input.ownerUserId);
  }

  return ids
    .filter((id) => id !== input.meId)
    .map((id) => input.members.find((member) => member.id === id)?.name)
    .filter((name): name is string => name !== undefined);
}

// The text with the tokens turned into "@Name" (a leaver keeps the name, an unknown or null one is the former label).
export function renderComment(
  body: string,
  names: Record<string, null | string>,
  formerLabel: string,
): string {
  return body.replace(TOKEN, (_match, id: string) => {
    const name = names[id];

    return `@${typeof name === "string" ? name : formerLabel}`;
  });
}

// The same rules as the API, to disable "Send" before the round trip.
export function validateComment(
  body: string,
  names: Record<string, null | string>,
  formerLabel = "Ex-membro",
): CommentInvalidReason | null {
  const text = body.trim();

  if (text === "") {
    return "EMPTY";
  }

  if (text.split("\n").length > COMMENT_MAX_LINES) {
    return "TOO_MANY_LINES";
  }

  return visibleLength(text, names, formerLabel) > COMMENT_MAX_LENGTH
    ? "TOO_LONG"
    : null;
}

// A token counts as "@" + the current name (an unknown one as "@" + the former label, 1 + its length).
export function visibleLength(
  body: string,
  names: Record<string, null | string>,
  formerLabel = "Ex-membro",
): number {
  return codePoints(renderComment(body.trim(), names, formerLabel));
}

// Code points, like the API counts them (an emoji is one).
function codePoints(text: string): number {
  return Array.from(text).length;
}

function escapePattern(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

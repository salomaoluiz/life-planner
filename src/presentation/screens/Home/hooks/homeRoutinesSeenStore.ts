// Spec 181 FR 17: whether the Routines section was on the Home the last time it loaded, kept for the session (not
// persisted), so a reload shows a skeleton only where the card was and nothing otherwise.
let seen = false;

function getRoutinesSeen(): boolean {
  return seen;
}

function resetRoutinesSeen() {
  seen = false;
}

function setRoutinesSeen(value: boolean) {
  seen = value;
}

export { getRoutinesSeen, resetRoutinesSeen, setRoutinesSeen };

// Maestro runScript (GraalJS, no network). Spec 183: the numbers the Summary flows expect from the report seed
// (subflows/setup/seed-routine-report.yaml), computed from the host clock like history-dates.js so a seed that straddles a
// week or a month edge still asserts the right text. Never a constant, never a looser pattern.
//
// The seed table (D0 is today, D1..D6 are 1 to 6 days ago; D0 is open and never counts):
//   E2E Trash  (daily, owner):  D6 done, D5 skipped, D4 missed, D3 done, D2 done, D1 done
//   E2E Dishes (daily, member): D6..D3 missed, D2 and D1 done BY THE OWNER on the member's turn
// For every period P (W0 = week of today, W1 = week before, M0 = month of today, M1 = month before) it outputs, as strings:
// (MS and MP as well: the month the Month switch opens on and the one before it)
//   EXP_<P>_START                       the Monday (week) or the 1st (month)
//   EXP_<P>_OVERALL_RATE|DONE|MISSED|SKIPPED   the overview tiles (Summary counts closed units); "—" when nothing closed
//   EXP_<P>_OWNER_DONE|SKIPPED|MISSED|RATE|COVERED   the owner card (done marks, own skipped/missed, rate on own turns,
//                                       "Did N in someone else's place")
//   EXP_<P>_MEMBER_DONE|SKIPPED|MISSED|RATE|COVERED_BY   the member card
//   EXP_<P>_EMPTY                       "true" when no unit closed in the period
// and, for the person dialog, the period that holds the member's misses (the week of today, else the week before):
//   EXP_FOCUS_START, EXP_FOCUS_ALL|MISSED|SKIPPED|COVERED (the chip counts), EXP_FOCUS_NEWEST_MISSED (the newest missed day).
function pad(value) {
  return value < 10 ? "0" + value : String(value);
}
function key(date) {
  return (
    date.getFullYear() +
    "-" +
    pad(date.getMonth() + 1) +
    "-" +
    pad(date.getDate())
  );
}
var now = new Date();
function shifted(offset) {
  return new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + offset,
    12,
  );
}
function day(offset) {
  return key(shifted(offset));
}
// [owner of the turn, outcome, who did it] per day offset; the dates come from the host clock.
var TRASH = { 6: "DONE", 5: "SKIPPED", 4: "MISSED", 3: "DONE", 2: "DONE", 1: "DONE" };
var DISHES = { 6: "MISSED", 5: "MISSED", 4: "MISSED", 3: "MISSED", 2: "DONE", 1: "DONE" };

function mondayOf(date) {
  var weekday = (date.getDay() + 6) % 7;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() - weekday, 12);
}
function periods() {
  var monday = mondayOf(shifted(0));
  var first = new Date(now.getFullYear(), now.getMonth(), 1, 12);
  // MS = the month the Month switch opens on (the month the week of today STARTS in, spec 183 FR 3: on the first days of a month
  // it is the month before M0), MP = the month before MS.
  var switched = new Date(monday.getFullYear(), monday.getMonth(), 1, 12);
  return {
    MS: [
      key(switched),
      key(new Date(switched.getFullYear(), switched.getMonth() + 1, 0, 12)),
    ],
    MP: [
      key(new Date(switched.getFullYear(), switched.getMonth() - 1, 1, 12)),
      key(new Date(switched.getFullYear(), switched.getMonth(), 0, 12)),
    ],
    W0: [key(monday), key(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6, 12))],
    W1: [
      key(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() - 7, 12)),
      key(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() - 1, 12)),
    ],
    M0: [key(first), key(new Date(first.getFullYear(), first.getMonth() + 1, 0, 12))],
    M1: [
      key(new Date(first.getFullYear(), first.getMonth() - 1, 1, 12)),
      key(new Date(first.getFullYear(), first.getMonth(), 0, 12)),
    ],
  };
}
function rate(done, missed) {
  var total = done + missed;
  return total === 0 ? "—" : String(Math.round((done / total) * 100));
}
function percent(value) {
  return value === "—" ? "—" : value + "%";
}
function inside(range, offset) {
  var date = day(-offset);
  return date >= range[0] && date <= range[1];
}

var all = periods();
Object.keys(all).forEach(function (name) {
  var range = all[name];
  var overall = { done: 0, missed: 0, skipped: 0 };
  var owner = { done: 0, skipped: 0, missed: 0, ownDone: 0, covered: 0 };
  var member = { done: 0, skipped: 0, missed: 0, ownDone: 0, coveredBy: 0 };
  for (var offset = 1; offset <= 6; offset += 1) {
    if (!inside(range, offset)) continue;
    var trash = TRASH[offset];
    var dishes = DISHES[offset];
    if (trash === "DONE") { overall.done += 1; owner.done += 1; owner.ownDone += 1; }
    if (trash === "SKIPPED") { overall.skipped += 1; owner.skipped += 1; }
    if (trash === "MISSED") { overall.missed += 1; owner.missed += 1; }
    if (dishes === "DONE") {
      overall.done += 1;
      owner.done += 1;
      owner.covered += 1;
      member.ownDone += 1;
      member.coveredBy += 1;
    }
    if (dishes === "MISSED") { overall.missed += 1; member.missed += 1; }
  }
  var empty = overall.done + overall.missed + overall.skipped === 0;
  var tile = function (value) { return empty ? "—" : String(value); };
  var prefix = "EXP_" + name + "_";
  output[prefix + "START"] = range[0];
  output[prefix + "EMPTY"] = String(empty);
  output[prefix + "OVERALL_RATE"] = percent(rate(overall.done, overall.missed));
  output[prefix + "OVERALL_DONE"] = tile(overall.done);
  output[prefix + "OVERALL_MISSED"] = tile(overall.missed);
  output[prefix + "OVERALL_SKIPPED"] = tile(overall.skipped);
  output[prefix + "OWNER_DONE"] = String(owner.done);
  output[prefix + "OWNER_SKIPPED"] = String(owner.skipped);
  output[prefix + "OWNER_MISSED"] = String(owner.missed);
  output[prefix + "OWNER_RATE"] = percent(rate(owner.ownDone, owner.missed));
  output[prefix + "OWNER_COVERED"] = "Did " + owner.covered + " in someone else's place";
  output[prefix + "MEMBER_DONE"] = String(member.done);
  output[prefix + "MEMBER_SKIPPED"] = String(member.skipped);
  output[prefix + "MEMBER_MISSED"] = String(member.missed);
  output[prefix + "MEMBER_RATE"] = percent(rate(member.ownDone, member.missed));
  output[prefix + "MEMBER_COVERED_BY"] =
    member.coveredBy === 0
      ? "None done by others on their turn"
      : member.coveredBy + " done by others on their turn";
  output[prefix + "MEMBER_MISSED_COUNT"] = String(member.missed);
});

// The dialog of the member: the period that holds the member's misses and its chip counts. The items are the member's own
// missed ones plus the ones done by the owner on the member's turn (covering).
var focus = output.EXP_W0_MEMBER_MISSED_COUNT !== "0" ? "W0" : "W1";
var focusRange = all[focus];
var missedCount = 0;
var coveredCount = 0;
var newest = "";
for (var o = 6; o >= 1; o -= 1) {
  if (!inside(focusRange, o)) continue;
  if (DISHES[o] === "MISSED") { missedCount += 1; newest = day(-o); }
  if (DISHES[o] === "DONE") coveredCount += 1;
}
output.EXP_FOCUS_START = focusRange[0];
output.EXP_FOCUS_MISSED = "Missed · " + missedCount;
output.EXP_FOCUS_SKIPPED = "Skipped · 0";
output.EXP_FOCUS_COVERED = "In someone's place · " + coveredCount;
output.EXP_FOCUS_ALL = "All · " + (missedCount + coveredCount);
output.EXP_FOCUS_NEWEST_MISSED = newest;

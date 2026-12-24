// Maestro runScript (GraalJS). Outputs the host-local calendar days the routine history flows use as test ids (spec 182).
// D0 is today, D1..D6 are 1 to 6 days ago and D_PLUS_1 tomorrow (`YYYY-MM-DD`). D1_PREV, D2_PREV, D3_PREV, D4_PREV,
// D5_PREV and D6_PREV are "true" when that day is in the month before today's (the calendar then needs the previous-month arrow), D_PLUS_1_NEXT is "true"
// when tomorrow is in the next month. Output only, no network. The days come from the host clock like today-dates.js.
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
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, 12);
}
output.D0 = key(shifted(0));
for (var n = 1; n <= 6; n += 1) {
  output["D" + n] = key(shifted(-n));
  output["D" + n + "_PREV"] = String(shifted(-n).getMonth() !== now.getMonth());
}
output.D_PLUS_1 = key(shifted(1));
output.D_PLUS_1_NEXT = String(shifted(1).getMonth() !== now.getMonth());

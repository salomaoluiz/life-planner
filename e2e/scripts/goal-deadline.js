// Maestro runScript (GraalJS). Outputs GOAL_DEADLINE: the month 6 months ahead as YYYY-MM (the goal form accepts
// this month up to 30 years ahead).
function pad(value) {
  return value < 10 ? "0" + value : String(value);
}
var deadline = new Date();
deadline.setDate(1);
deadline.setMonth(deadline.getMonth() + 6);
output.GOAL_DEADLINE =
  deadline.getFullYear() + "-" + pad(deadline.getMonth() + 1);

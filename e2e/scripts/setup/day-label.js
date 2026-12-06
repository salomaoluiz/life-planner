// Maestro runScript (GraalJS). Outputs DAY: the device local day OFFSET days from today as `YYYY-MM-DD` (spec 147).
function pad(value) {
  return value < 10 ? "0" + value : String(value);
}
var date = new Date();
date.setDate(date.getDate() + Number(OFFSET));

output.DAY =
  date.getFullYear() +
  "-" +
  pad(date.getMonth() + 1) +
  "-" +
  pad(date.getDate());

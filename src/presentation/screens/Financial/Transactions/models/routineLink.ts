// Spec 187 FR 8 (decision: the month of the row): where the routine chip and the "Routine" line of a transaction lead: the detail of the
// routine on its Expenses tab, on the month of the transaction (the existing detail route, never a new dynamic one).
export function routineLinkPath(routineId: string, date: string): string {
  return `/routines/detail/${routineId}?tab=expenses&month=${date.slice(0, 7)}`;
}

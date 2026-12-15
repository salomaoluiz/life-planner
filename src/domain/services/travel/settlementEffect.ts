// Spec 160 FR 22: what a payment does to the balances, shown in the modal before it is saved. Same rule as the server:
// the group that pays goes up, the group that receives goes down, so the nets still sum to zero.
export interface BalanceLine {
  after: number;
  before: number;
  key: string;
}
export interface PaymentEffect {
  amountBrl: number;
  from: string;
  to: string;
}

export function effectOf(
  nets: { key: string; net: number }[],
  payment: PaymentEffect,
  replacing?: PaymentEffect,
): BalanceLine[] {
  return nets
    .filter(
      (row) =>
        row.key === payment.from ||
        row.key === payment.to ||
        row.key === replacing?.from ||
        row.key === replacing?.to,
    )
    .map((row) => {
      const before = row.net;
      const base = replacing ? before + delta(row.key, replacing, -1) : before;

      return {
        after: base + delta(row.key, payment, 1),
        before,
        key: row.key,
      };
    });
}

// How much of the payment goes beyond what the paying group owed (spec 160 FR 5: "will have R$ X to receive").
export function overpaidBy(line: BalanceLine | undefined): number {
  return line && line.after > 0 ? line.after : 0;
}

function delta(key: string, payment: PaymentEffect, sign: -1 | 1): number {
  if (key === payment.from) {
    return sign * payment.amountBrl;
  }

  return key === payment.to ? -sign * payment.amountBrl : 0;
}

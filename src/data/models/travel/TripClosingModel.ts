import {
  ClosingBookings,
  ClosingGroup,
  ClosingGroupRows,
  ClosingSettlements,
  ConfirmedAmount,
  TripClosing,
} from "@domain/entities/travel/TripClosingEntities";

type Json = Record<string, unknown>;

// Spec 163 section 7: a part the server could not read arrives as null and stays null.
class TripClosingModel {
  static toConfirmed(data: Json): ConfirmedAmount[] {
    return ((data.items as Json[]) ?? []).map((item) => ({
      id: String(item.id),
      iofAmount: typeof item.iofAmount === "number" ? item.iofAmount : null,
      value: Number(item.value),
    }));
  }

  static toGroup(data: Json): ClosingGroup {
    return {
      accountId: nullableText(data.accountId) ?? undefined,
      closingDate: nullableText(data.closingDate) ?? undefined,
      count: Number(data.count),
      creditCardId: nullableText(data.creditCardId) ?? undefined,
      dueDate: nullableText(data.dueDate) ?? undefined,
      estimatedBrl: Number(data.estimatedBrl),
      invoiceMonth: nullableText(data.invoiceMonth) ?? undefined,
      key: String(data.key),
      kind: data.kind === "CARD" ? "CARD" : "ACCOUNT",
      name: String(data.name ?? ""),
      state: (nullableText(data.state) ?? undefined) as ClosingGroup["state"],
    };
  }

  static toGroupRows(data: Json): ClosingGroupRows {
    return {
      averageRate: nullableText(data.averageRate),
      group: TripClosingModel.toGroup(data.group as Json),
      iofBp: Number(data.iofBp ?? 350),
      rows: ((data.rows as Json[]) ?? []).map((row) => ({
        date: String(row.date),
        description: String(row.description ?? ""),
        fxRate: nullableText(row.fxRate),
        id: String(row.id),
        invoicePaid: row.invoicePaid === true,
        originalAmount:
          typeof row.originalAmount === "number" ? row.originalAmount : null,
        originalCurrency: nullableText(row.originalCurrency),
        value: Number(row.value),
      })),
    };
  }

  static toView(data: Json): TripClosing {
    const estimated = (data.estimated as Json) ?? {};
    const summary = (data.summary as Json) ?? {};
    const unpaid = (data.unpaid as Json) ?? {};
    const budget = summary.budget as Json | null;
    const goal = summary.savingsGoal as Json | null;
    const exchange = summary.exchangeResult as Json | null;
    const bookings = data.bookingsLeftToPay as Json | null;
    const settlements = data.settlements as Json | null;
    const first = unpaid.first as Json | null;

    return {
      bookingsLeftToPay: bookings
        ? ({
            count: Number(bookings.count),
            first: bookings.first
              ? {
                  bookingId: String((bookings.first as Json).bookingId),
                  currency: String((bookings.first as Json).currency ?? "BRL"),
                  leftToPay: Number((bookings.first as Json).leftToPay),
                  title: String((bookings.first as Json).title ?? ""),
                }
              : null,
          } as ClosingBookings)
        : null,
      closedAt: nullableText(data.closedAt),
      estimated: {
        count: Number(estimated.count ?? 0),
        estimatedBrl: Number(estimated.estimatedBrl ?? 0),
        groups: ((estimated.groups as Json[]) ?? []).map(
          TripClosingModel.toGroup,
        ),
        others: ((estimated.others as Json[]) ?? []).map((other) => ({
          count: Number(other.count),
          name: String(other.name ?? ""),
          userId: String(other.userId),
        })),
        othersCount: Number(estimated.othersCount ?? 0),
      },
      iofBp: Number(data.iofBp ?? 350),
      leftovers: ((data.leftovers as Json[]) ?? []).map((item) => ({
        accountId: String(item.accountId),
        amount: Number(item.amount),
        brl: Number(item.brl),
        currency: String(item.currency ?? ""),
        name: String(item.name ?? ""),
      })),
      pendingTotal: Number(data.pendingTotal ?? 0),
      readOnly: data.readOnly === true,
      settlements: settlements
        ? ({
            pending: settlements.pending === true,
            summary: settlements.summary
              ? {
                  amount: Number((settlements.summary as Json).amount),
                  debtorName: String(
                    (settlements.summary as Json).debtorName ?? "",
                  ),
                  householdOwes:
                    (settlements.summary as Json).householdOwes === true,
                  moreCount: Number((settlements.summary as Json).moreCount),
                }
              : null,
          } as ClosingSettlements)
        : null,
      status: String(data.status ?? ""),
      summary: {
        budget: budget
          ? {
              amount: Number(budget.amount),
              state: String(budget.state),
              usedBp: Number(budget.usedBp),
            }
          : null,
        estimatesMayChange: Number(summary.estimatesMayChange ?? 0),
        exchangeResult: exchange ? { brl: Number(exchange.brl) } : null,
        iofPaid: Number(summary.iofPaid ?? 0),
        savingsGoal: goal
          ? { reachedBp: Number(goal.reachedBp), state: String(goal.state) }
          : null,
        totalBrl:
          typeof summary.totalBrl === "number" ? summary.totalBrl : null,
      },
      unpaid: {
        count: Number(unpaid.count ?? 0),
        first: first
          ? {
              description: String(first.description ?? ""),
              transactionId: String(first.transactionId),
              value: Number(first.value),
            }
          : null,
      },
    };
  }
}

function nullableText(value: unknown): null | string {
  return typeof value === "string" ? value : null;
}

export default TripClosingModel;

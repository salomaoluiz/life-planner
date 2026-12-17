import { BudgetState } from "@domain/entities/travel/TripBudgetEntities";
import { TripStatus } from "@domain/entities/travel/TripEntities";
import {
  TripCompare,
  TripCompareCandidate,
  TripCompareCandidatesPage,
  TripCompareCategory,
  TripCompareMarks,
  TripCompareTrip,
  TripReport,
  TripReportBudget,
  TripReportBudgetLine,
  TripReportCategory,
  TripReportCategoryLookup,
  TripReportCurrency,
  TripReportDay,
  TripReportPayer,
} from "@domain/entities/travel/TripReportEntities";

type Json = Record<string, unknown>;

// Spec 148 section 7: the report and the comparison, read only.
class TripReportModel {
  static toCandidates(data: Json): TripCompareCandidatesPage {
    return {
      defaultIds: ((data.defaultIds as string[]) ?? []).map(String),
      items: ((data.items as Json[]) ?? []).map(
        (item): TripCompareCandidate => ({
          endDate: String(item.endDate),
          id: String(item.id),
          name: String(item.name),
          startDate: String(item.startDate),
          status: item.status as TripStatus,
        }),
      ),
      nextCursor: (data.nextCursor as null | string) ?? null,
    };
  }

  static toCompare(data: Json): TripCompare {
    return {
      categories: ((data.categories as Json[]) ?? []).map(
        (category): TripCompareCategory => ({
          amounts: numbers(category.amounts as Json),
          key: String(category.key),
          marks: toMarks(category.marks),
          name: (category.name as null | string) ?? null,
          perDay: numbers(category.perDay as Json),
        }),
      ),
      marks: Object.fromEntries(
        Object.entries((data.marks as Json) ?? {}).map(([key, value]) => [
          key,
          toMarks(value),
        ]),
      ),
      trips: ((data.trips as Json[]) ?? []).map(
        (trip): TripCompareTrip => ({
          budgetUsedBp: toNullableNumber(trip.budgetUsedBp),
          days: Number(trip.days),
          id: String(trip.id),
          name: String(trip.name),
          partial: trip.partial === true,
          perDay: Number(trip.perDay),
          perPerson: Number(trip.perPerson),
          perPersonPerDay: Number(trip.perPersonPerDay),
          status: trip.status as TripStatus,
          total: Number(trip.total),
          travelers: Number(trip.travelers),
        }),
      ),
    };
  }

  static toReport(data: Json): TripReport {
    const summary = (data.summary as Json) ?? {};
    const phases = (data.phases as Json) ?? {};
    const lookups = (data.lookups as Json) ?? {};
    const trip = (data.trip as Json) ?? {};
    const budget = data.budget as Json | null | undefined;

    return {
      budget: budget ? TripReportModel.toBudget(budget) : null,
      categories: ((data.categories as Json[]) ?? []).map(
        (category): TripReportCategory => ({
          amount: Number(category.amount),
          bp: Number(category.bp),
          categoryId: (category.categoryId as null | string) ?? null,
          children: ((category.children as Json[]) ?? []).map((child) => ({
            amount: Number(child.amount),
            categoryId: String(child.categoryId),
          })),
        }),
      ),
      closedAt: typeof data.closedAt === "string" ? data.closedAt : null,
      currencies: ((data.currencies as Json[]) ?? []).map(
        (currency): TripReportCurrency => ({
          brl: Number(currency.brl),
          currency: String(currency.currency),
          original: Number(currency.original),
          rate: (currency.rate as null | string) ?? null,
        }),
      ),
      days: ((data.days as Json[]) ?? []).map(
        (day): TripReportDay => ({
          amount: Number(day.amount),
          date: String(day.date),
        }),
      ),
      exchangeResult: data.exchangeResult
        ? {
            brl: Number((data.exchangeResult as Json).brl),
            exchanges: Number((data.exchangeResult as Json).exchanges),
          }
        : null,
      iofPaid: Number(data.iofPaid ?? 0),
      lookups: {
        categories: ((lookups.categories as Json[]) ?? []).map(
          (category): TripReportCategoryLookup => ({
            color: String(category.color),
            icon: String(category.icon),
            id: String(category.id),
            name: String(category.name),
            parentId: (category.parentId as null | string) ?? null,
          }),
        ),
        users: ((lookups.users as Json[]) ?? []).map((user) => ({
          id: String(user.id),
          name: String(user.name),
        })),
      },
      partial: data.partial === true,
      payers: ((data.payers as Json[]) ?? []).map(
        (payer): TripReportPayer => ({
          amount: Number(payer.amount),
          bp: Number(payer.bp),
          kind: payer.kind as TripReportPayer["kind"],
          userId: (payer.userId as null | string) ?? null,
        }),
      ),
      phases: {
        after: Number(phases.after ?? 0),
        before: Number(phases.before ?? 0),
        during: Number(phases.during ?? 0),
        duringPerDay: Number(phases.duringPerDay ?? 0),
      },
      summary: {
        approxMissing: Number(summary.approxMissing ?? 0),
        averageSoFar: toNullableNumber(summary.averageSoFar),
        days: Number(summary.days ?? 0),
        estimated: Number(summary.estimated ?? 0),
        perDay: Number(summary.perDay ?? 0),
        perPerson: Number(summary.perPerson ?? 0),
        perPersonPerDay: Number(summary.perPersonPerDay ?? 0),
        plannedStillToCome: Number(summary.plannedStillToCome ?? 0),
        total: Number(summary.total ?? 0),
      },
      trip: {
        currency: (trip.currency as null | string) ?? null,
        endDate: String(trip.endDate ?? ""),
        id: String(trip.id ?? ""),
        name: String(trip.name ?? ""),
        startDate: String(trip.startDate ?? ""),
        status: trip.status as TripStatus,
        travelerCount: Number(trip.travelerCount ?? 0),
      },
    };
  }

  private static toBudget(data: Json): TripReportBudget {
    const other = (data.other as Json) ?? {};

    return {
      lines: ((data.lines as Json[]) ?? []).map(
        (line): TripReportBudgetLine => ({
          actual: Number(line.actual),
          budgeted: Number(line.budgeted),
          categoryId: String(line.categoryId),
          difference: Number(line.difference),
          lineId: String(line.lineId),
          state: line.state as BudgetState,
        }),
      ),
      other: {
        actual: Number(other.actual ?? 0),
        budgeted: toNullableNumber(other.budgeted),
        difference: toNullableNumber(other.difference),
        state: (other.state as BudgetState) ?? "NONE",
      },
      total: Number(data.total ?? 0),
      usedBp: Number(data.usedBp ?? 0),
    };
  }
}

function numbers(data: Json | undefined): Record<string, number> {
  return Object.fromEntries(
    Object.entries(data ?? {}).map(([key, value]) => [key, Number(value)]),
  );
}

function toMarks(data: unknown): null | TripCompareMarks {
  const marks = data as Json | null | undefined;

  return marks
    ? { highest: String(marks.highest), lowest: String(marks.lowest) }
    : null;
}

function toNullableNumber(value: unknown): null | number {
  return value === null || value === undefined ? null : Number(value);
}

export default TripReportModel;

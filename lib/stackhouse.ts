import { CATEGORIES, HOUSEMATES } from "@/data/stackhouse";
import {
  BalanceSummary,
  Expense,
  ExpenseCategory,
  ExpenseStats,
  PersonId,
  Settlement
} from "@/types/stackhouse";

export const STORAGE_KEY = "stackhouse-split-data-v1";

export function toCents(amount: number) {
  return Math.round(amount * 100);
}

export function fromCents(amountCents: number) {
  return amountCents / 100;
}

export function formatCurrency(amountCents: number) {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD"
  }).format(fromCents(amountCents));
}

export function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-CA", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(`${date}T00:00:00`));
}

export function getPersonName(personId: PersonId) {
  return HOUSEMATES.find((person) => person.id === personId)?.name ?? personId;
}

export function createId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `expense-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function splitEqual(amountCents: number, participants: PersonId[]) {
  const sortedParticipants = [...participants].sort();
  const baseShare = Math.floor(amountCents / sortedParticipants.length);
  const remainder = amountCents % sortedParticipants.length;

  return sortedParticipants.reduce(
    (accumulator, personId, index) => {
      accumulator[personId] = baseShare + (index < remainder ? 1 : 0);
      return accumulator;
    },
    {} as Record<PersonId, number>
  );
}

export function getExpenseShares(expense: Expense) {
  const amountCents = toCents(expense.amount);

  if (expense.splitType === "equal") {
    return splitEqual(amountCents, expense.participants);
  }

  return expense.participants.reduce(
    (accumulator, personId) => {
      accumulator[personId] = toCents(expense.customSplit?.[personId] ?? 0);
      return accumulator;
    },
    {} as Record<PersonId, number>
  );
}

export function validateCustomSplit(
  amount: number,
  participants: PersonId[],
  customSplit: Partial<Record<PersonId, number>> | undefined
) {
  const selectedTotal = participants.reduce(
    (sum, personId) => sum + toCents(customSplit?.[personId] ?? 0),
    0
  );

  return selectedTotal === toCents(amount);
}

export function computeBalances(expenses: Expense[]): BalanceSummary[] {
  const summaryByPerson = HOUSEMATES.reduce(
    (accumulator, person) => {
      accumulator[person.id] = {
        personId: person.id,
        paidCents: 0,
        owedCents: 0,
        balanceCents: 0
      };
      return accumulator;
    },
    {} as Record<PersonId, BalanceSummary>
  );

  expenses.forEach((expense) => {
    const amountCents = toCents(expense.amount);
    const shares = getExpenseShares(expense);

    summaryByPerson[expense.payer].paidCents += amountCents;

    Object.entries(shares).forEach(([personId, share]) => {
      summaryByPerson[personId as PersonId].owedCents += share;
    });
  });

  return HOUSEMATES.map((person) => {
    const summary = summaryByPerson[person.id];
    return {
      ...summary,
      balanceCents: summary.paidCents - summary.owedCents
    };
  });
}

export function computeSettlements(balances: BalanceSummary[]): Settlement[] {
  const creditors = balances
    .filter((balance) => balance.balanceCents > 0)
    .map((balance) => ({ personId: balance.personId, amountCents: balance.balanceCents }))
    .sort((left, right) => right.amountCents - left.amountCents);

  const debtors = balances
    .filter((balance) => balance.balanceCents < 0)
    .map((balance) => ({ personId: balance.personId, amountCents: Math.abs(balance.balanceCents) }))
    .sort((left, right) => right.amountCents - left.amountCents);

  const settlements: Settlement[] = [];

  let creditorIndex = 0;
  let debtorIndex = 0;

  while (creditorIndex < creditors.length && debtorIndex < debtors.length) {
    const creditor = creditors[creditorIndex];
    const debtor = debtors[debtorIndex];
    const paymentAmount = Math.min(creditor.amountCents, debtor.amountCents);

    settlements.push({
      from: debtor.personId,
      to: creditor.personId,
      amountCents: paymentAmount
    });

    creditor.amountCents -= paymentAmount;
    debtor.amountCents -= paymentAmount;

    if (creditor.amountCents === 0) {
      creditorIndex += 1;
    }

    if (debtor.amountCents === 0) {
      debtorIndex += 1;
    }
  }

  return settlements;
}

export function buildExpenseStats(expenses: Expense[]): ExpenseStats {
  const sortedExpenses = [...expenses].sort((left, right) =>
    `${right.date}-${right.createdAt}`.localeCompare(`${left.date}-${left.createdAt}`)
  );
  const balances = computeBalances(sortedExpenses);
  const settlements = computeSettlements(balances);
  const categoryTotals = CATEGORIES.reduce(
    (accumulator, category) => {
      accumulator[category] = 0;
      return accumulator;
    },
    {} as Record<ExpenseCategory, number>
  );

  let totalCents = 0;
  let monthlyTotalCents = 0;
  const currentMonth = new Date().toISOString().slice(0, 7);

  sortedExpenses.forEach((expense) => {
    const amountCents = toCents(expense.amount);
    totalCents += amountCents;
    categoryTotals[expense.category] += amountCents;

    if (expense.date.startsWith(currentMonth)) {
      monthlyTotalCents += amountCents;
    }
  });

  return {
    totalCents,
    recentExpenses: sortedExpenses.slice(0, 5),
    balances,
    settlements,
    categoryTotals,
    monthlyTotalCents
  };
}

export function exportExpenses(expenses: Expense[]) {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      expenses
    },
    null,
    2
  );
}

export function parseImportedExpenses(value: string) {
  const parsed = JSON.parse(value) as { expenses?: Expense[] };

  if (!parsed.expenses || !Array.isArray(parsed.expenses)) {
    throw new Error("Imported file does not contain a valid expenses array.");
  }

  return parsed.expenses;
}

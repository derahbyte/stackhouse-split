export type PersonId = "chidera" | "mario" | "george";

export type SplitType = "equal" | "custom";

export type ExpenseCategory =
  | "Rent"
  | "Groceries"
  | "Wi-Fi"
  | "Electricity"
  | "Water"
  | "Household Items"
  | "Miscellaneous";

export type Person = {
  id: PersonId;
  name: string;
};

export type Expense = {
  id: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  payer: PersonId;
  participants: PersonId[];
  splitType: SplitType;
  customSplit?: Partial<Record<PersonId, number>>;
  date: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
};

export type ExpenseDraft = Omit<Expense, "id" | "createdAt" | "updatedAt">;

export type BalanceSummary = {
  personId: PersonId;
  paidCents: number;
  owedCents: number;
  balanceCents: number;
};

export type Settlement = {
  from: PersonId;
  to: PersonId;
  amountCents: number;
};

export type ExpenseStats = {
  totalCents: number;
  recentExpenses: Expense[];
  balances: BalanceSummary[];
  settlements: Settlement[];
  categoryTotals: Record<ExpenseCategory, number>;
  monthlyTotalCents: number;
};

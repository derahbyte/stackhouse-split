import { Expense, ExpenseCategory, Person } from "@/types/stackhouse";

export const HOUSEMATES: Person[] = [
  { id: "chidera", name: "Chidera" },
  { id: "mario", name: "Mario" },
  { id: "george", name: "George" }
];

export const CATEGORIES: ExpenseCategory[] = [
  "Rent",
  "Groceries",
  "Wi-Fi",
  "Electricity",
  "Water",
  "Household Items",
  "Miscellaneous"
];

const createdAt = "2026-03-01T09:00:00.000Z";

export const SEEDED_EXPENSES: Expense[] = [
  {
    id: "seed-rent",
    title: "March Rent",
    amount: 900,
    category: "Rent",
    payer: "chidera",
    participants: ["chidera", "mario", "george"],
    splitType: "equal",
    date: "2026-03-01",
    notes: "Main rent payment for the month.",
    createdAt,
    updatedAt: createdAt
  },
  {
    id: "seed-wifi",
    title: "Home Wi-Fi",
    amount: 90,
    category: "Wi-Fi",
    payer: "mario",
    participants: ["chidera", "mario", "george"],
    splitType: "equal",
    date: "2026-03-08",
    notes: "Monthly internet bill.",
    createdAt: "2026-03-08T18:00:00.000Z",
    updatedAt: "2026-03-08T18:00:00.000Z"
  },
  {
    id: "seed-groceries",
    title: "Midweek Groceries",
    amount: 60,
    category: "Groceries",
    payer: "george",
    participants: ["george", "chidera"],
    splitType: "equal",
    date: "2026-03-14",
    notes: "Produce, eggs, and pantry restock.",
    createdAt: "2026-03-14T14:30:00.000Z",
    updatedAt: "2026-03-14T14:30:00.000Z"
  }
];

export const EMPTY_FILTER = "all";

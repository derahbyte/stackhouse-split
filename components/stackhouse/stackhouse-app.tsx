"use client";

import { type ChangeEvent, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  CalendarDays,
  CreditCard,
  HandCoins,
  Pencil,
  Plus,
  RefreshCcw,
  Trash2,
  Wallet
} from "lucide-react";
import { CATEGORIES, EMPTY_FILTER, HOUSEMATES, SEEDED_EXPENSES } from "@/data/stackhouse";
import {
  STORAGE_KEY,
  buildExpenseStats,
  createId,
  exportExpenses,
  formatCurrency,
  formatDate,
  getExpenseShares,
  getPersonName,
  parseImportedExpenses
} from "@/lib/stackhouse";
import { cn } from "@/lib/utils";
import { Expense, ExpenseDraft } from "@/types/stackhouse";
import { ExpenseForm } from "@/components/stackhouse/expense-form";
import { Modal } from "@/components/stackhouse/modal";
import { ToastProvider, useToast } from "@/components/stackhouse/toast-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";

type TabId = "dashboard" | "add" | "history" | "settle";

const TABS: Array<{ id: TabId; label: string }> = [
  { id: "dashboard", label: "Dashboard" },
  { id: "add", label: "Add Expense" },
  { id: "history", label: "History" },
  { id: "settle", label: "Settle Up" }
];

export function StackHouseApp() {
  return (
    <ToastProvider>
      <StackHouseWorkspace />
    </ToastProvider>
  );
}

function StackHouseWorkspace() {
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const hasLoadedRef = useRef(false);
  const [activeTab, setActiveTab] = useState<TabId>("dashboard");
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [ready, setReady] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string>(EMPTY_FILTER);
  const [payerFilter, setPayerFilter] = useState<string>(EMPTY_FILTER);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [deleteExpenseId, setDeleteExpenseId] = useState<string | null>(null);
  const [resetOpen, setResetOpen] = useState(false);

  useEffect(() => {
    const storedValue = window.localStorage.getItem(STORAGE_KEY);

    if (!storedValue) {
      setExpenses(SEEDED_EXPENSES);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(SEEDED_EXPENSES));
      showToast("Loaded demo expenses to get you started.", "info");
    } else {
      try {
        const parsedExpenses = JSON.parse(storedValue) as Expense[];
        setExpenses(parsedExpenses);
      } catch {
        setExpenses(SEEDED_EXPENSES);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(SEEDED_EXPENSES));
        showToast("Saved data was corrupted, so demo data was restored.", "error");
      }
    }

    hasLoadedRef.current = true;
    setReady(true);
  }, [showToast]);

  useEffect(() => {
    if (!hasLoadedRef.current) {
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  }, [expenses]);

  const stats = useMemo(() => buildExpenseStats(expenses), [expenses]);

  const filteredExpenses = useMemo(() => {
    return [...expenses]
      .sort((left, right) =>
        `${right.date}-${right.createdAt}`.localeCompare(`${left.date}-${left.createdAt}`)
      )
      .filter((expense) => categoryFilter === EMPTY_FILTER || expense.category === categoryFilter)
      .filter((expense) => payerFilter === EMPTY_FILTER || expense.payer === payerFilter);
  }, [categoryFilter, expenses, payerFilter]);

  function handleAddExpense(draft: ExpenseDraft) {
    const now = new Date().toISOString();
    const nextExpense: Expense = {
      ...draft,
      id: createId(),
      createdAt: now,
      updatedAt: now
    };

    setExpenses((current) => [...current, nextExpense]);
    setActiveTab("dashboard");
    showToast("Expense added.", "success");
  }

  function handleUpdateExpense(draft: ExpenseDraft) {
    if (!editingExpense) {
      return;
    }

    setExpenses((current) =>
      current.map((expense) =>
        expense.id === editingExpense.id
          ? {
              ...expense,
              ...draft,
              updatedAt: new Date().toISOString()
            }
          : expense
      )
    );

    setEditingExpense(null);
    showToast("Expense updated.", "success");
  }

  function handleDeleteExpense() {
    if (!deleteExpenseId) {
      return;
    }

    setExpenses((current) => current.filter((expense) => expense.id !== deleteExpenseId));
    setDeleteExpenseId(null);
    showToast("Expense deleted.", "success");
  }

  function handleReset() {
    setExpenses([]);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
    setResetOpen(false);
    setActiveTab("dashboard");
    showToast("All data has been reset.", "success");
  }

  function handleExport() {
    const blob = new Blob([exportExpenses(expenses)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `stackhouse-split-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    showToast("Exported data as JSON.", "success");
  }

  function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      try {
        const imported = parseImportedExpenses(String(reader.result));
        setExpenses(imported);
        showToast("Imported expense data.", "success");
      } catch (error) {
        showToast(
          error instanceof Error ? error.message : "Unable to import that JSON file.",
          "error"
        );
      } finally {
        event.target.value = "";
      }
    };

    reader.readAsText(file);
  }

  const outstandingSettlements = stats.settlements.length;

  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-6 rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-card backdrop-blur-sm">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-3">
              <div className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-800">
                House finances
              </div>
              <div>
                <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                  StackHouse Split
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                  Simple house expense tracking for Chidera, Mario, and George.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button variant="secondary" onClick={handleExport}>
                <ArrowDownToLine className="h-4 w-4" />
                Export JSON
              </Button>
              <Button variant="secondary" onClick={() => fileInputRef.current?.click()}>
                <ArrowUpFromLine className="h-4 w-4" />
                Import JSON
              </Button>
              <Button variant="ghost" onClick={() => setResetOpen(true)}>
                <RefreshCcw className="h-4 w-4" />
                Reset data
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                className="hidden"
                onChange={handleImport}
              />
            </div>
          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-4">
            <SummaryPill
              icon={<Wallet className="h-4 w-4" />}
              label="Total expenses"
              value={formatCurrency(stats.totalCents)}
            />
            <SummaryPill
              icon={<CalendarDays className="h-4 w-4" />}
              label="This month"
              value={formatCurrency(stats.monthlyTotalCents)}
            />
            <SummaryPill
              icon={<CreditCard className="h-4 w-4" />}
              label="Recent expenses"
              value={String(stats.recentExpenses.length)}
            />
            <SummaryPill
              icon={<HandCoins className="h-4 w-4" />}
              label="Outstanding balances"
              value={String(outstandingSettlements)}
            />
          </div>
        </header>

        <nav className="mb-6 flex gap-3 overflow-x-auto pb-1">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={cn(
                "whitespace-nowrap rounded-full border px-4 py-2.5 text-sm font-medium transition",
                activeTab === tab.id
                  ? "border-brand-500 bg-brand-500 text-white shadow-soft"
                  : "border-white/70 bg-white/80 text-slate-700 hover:border-brand-200 hover:bg-brand-50"
              )}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {!ready ? (
          <Card className="p-8 text-center text-sm text-slate-500">Loading house data...</Card>
        ) : null}

        {ready && activeTab === "dashboard" ? (
          <section className="space-y-6">
            <div className="grid gap-5 lg:grid-cols-[1.35fr_0.95fr]">
              <Card className="rounded-[2rem] p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-semibold text-slate-950">Current balances</h2>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      Positive means that person should receive money. Negative means they owe.
                    </p>
                  </div>
                  <Button variant="ghost" onClick={() => setActiveTab("add")}>
                    <Plus className="h-4 w-4" />
                    Add expense
                  </Button>
                </div>
                <div className="mt-6 grid gap-4 md:grid-cols-3">
                  {stats.balances.map((balance) => (
                    <div
                      key={balance.personId}
                      className="rounded-[1.75rem] border border-surface-border bg-[#fbf8f2] p-5"
                    >
                      <p className="text-sm font-medium text-slate-500">
                        {getPersonName(balance.personId)}
                      </p>
                      <p
                        className={cn(
                          "mt-3 text-2xl font-semibold",
                          balance.balanceCents > 0 && "text-emerald-700",
                          balance.balanceCents < 0 && "text-rose-700",
                          balance.balanceCents === 0 && "text-slate-900"
                        )}
                      >
                        {formatCurrency(balance.balanceCents)}
                      </p>
                      <div className="mt-4 space-y-1 text-sm text-slate-600">
                        <p>Paid: {formatCurrency(balance.paidCents)}</p>
                        <p>Share: {formatCurrency(balance.owedCents)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="rounded-[2rem] p-6">
                <h2 className="text-xl font-semibold text-slate-950">Who owes who</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Simplified debts show the minimum number of payments needed to settle up.
                </p>
                <div className="mt-6 space-y-3">
                  {stats.settlements.length === 0 ? (
                    <EmptyState
                      title="All settled"
                      description="No payments needed right now. Everyone is square."
                    />
                  ) : (
                    stats.settlements.map((settlement) => (
                      <div
                        key={`${settlement.from}-${settlement.to}`}
                        className="rounded-[1.5rem] border border-amber-100 bg-amber-50/80 p-4"
                      >
                        <p className="text-sm font-medium text-slate-900">
                          {getPersonName(settlement.from)} owes {getPersonName(settlement.to)}
                        </p>
                        <p className="mt-1 text-xl font-semibold text-amber-900">
                          {formatCurrency(settlement.amountCents)}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </Card>
            </div>

            <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
              <Card className="rounded-[2rem] p-6">
                <h2 className="text-xl font-semibold text-slate-950">Recent expenses</h2>
                <div className="mt-5 space-y-3">
                  {stats.recentExpenses.length === 0 ? (
                    <EmptyState
                      title="No expenses yet"
                      description="Add your first shared cost to start tracking the house budget."
                    />
                  ) : (
                    stats.recentExpenses.map((expense) => (
                      <div
                        key={expense.id}
                        className="flex flex-col gap-3 rounded-[1.5rem] border border-surface-border bg-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-medium text-slate-900">{expense.title}</p>
                            <Badge>{expense.category}</Badge>
                          </div>
                          <p className="mt-1 text-sm text-slate-600">
                            Paid by {getPersonName(expense.payer)} on {formatDate(expense.date)}
                          </p>
                        </div>
                        <p className="text-lg font-semibold text-slate-950">
                          {formatCurrency(Math.round(expense.amount * 100))}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </Card>

              <Card className="rounded-[2rem] p-6">
                <h2 className="text-xl font-semibold text-slate-950">Category totals</h2>
                <div className="mt-5 space-y-4">
                  {CATEGORIES.map((category) => {
                    const amountCents = stats.categoryTotals[category];
                    const width = stats.totalCents === 0 ? 0 : (amountCents / stats.totalCents) * 100;

                    return (
                      <div key={category}>
                        <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                          <span className="font-medium text-slate-700">{category}</span>
                          <span className="text-slate-500">{formatCurrency(amountCents)}</span>
                        </div>
                        <div className="h-3 rounded-full bg-slate-200">
                          <div
                            className="h-3 rounded-full bg-gradient-to-r from-brand-400 to-emerald-400"
                            style={{ width: `${width}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            </div>
          </section>
        ) : null}

        {ready && activeTab === "add" ? (
          <section className="space-y-6">
            <ExpenseForm submitLabel="Save expense" onSubmit={handleAddExpense} />
          </section>
        ) : null}

        {ready && activeTab === "history" ? (
          <section className="space-y-6">
            <Card className="rounded-[2rem] p-5">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-900">
                    Filter by category
                  </label>
                  <Select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
                    <option value={EMPTY_FILTER}>All categories</option>
                    {CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-900">
                    Filter by payer
                  </label>
                  <Select value={payerFilter} onChange={(event) => setPayerFilter(event.target.value)}>
                    <option value={EMPTY_FILTER}>All payers</option>
                    {HOUSEMATES.map((housemate) => (
                      <option key={housemate.id} value={housemate.id}>
                        {housemate.name}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
            </Card>

            <div className="space-y-4">
              {filteredExpenses.length === 0 ? (
                <EmptyState
                  title="No matching expenses"
                  description="Try changing the filters or add a new expense."
                />
              ) : (
                filteredExpenses.map((expense) => {
                  const shares = getExpenseShares(expense);

                  return (
                    <Card key={expense.id} className="rounded-[2rem] p-5">
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-lg font-semibold text-slate-950">{expense.title}</h3>
                            <Badge>{expense.category}</Badge>
                            <Badge tone="muted">
                              {expense.splitType === "equal" ? "Equal split" : "Custom split"}
                            </Badge>
                          </div>
                          <div className="grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                            <p>Paid by {getPersonName(expense.payer)}</p>
                            <p>Date: {formatDate(expense.date)}</p>
                            <p>
                              Participants:{" "}
                              {expense.participants.map((participant) => getPersonName(participant)).join(", ")}
                            </p>
                            <p>Amount: {formatCurrency(Math.round(expense.amount * 100))}</p>
                          </div>
                          <div className="rounded-[1.5rem] border border-surface-border bg-[#fbf8f2] p-4">
                            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                              Split breakdown
                            </p>
                            <div className="mt-3 grid gap-2 sm:grid-cols-3">
                              {expense.participants.map((participant) => (
                                <div key={participant} className="text-sm text-slate-700">
                                  <span className="font-medium text-slate-900">{getPersonName(participant)}</span>
                                  <span className="ml-2">{formatCurrency(shares[participant] ?? 0)}</span>
                                </div>
                              ))}
                            </div>
                            {expense.notes ? (
                              <p className="mt-3 text-sm leading-6 text-slate-600">{expense.notes}</p>
                            ) : null}
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <Button variant="secondary" onClick={() => setEditingExpense(expense)}>
                            <Pencil className="h-4 w-4" />
                            Edit
                          </Button>
                          <Button variant="ghost" onClick={() => setDeleteExpenseId(expense.id)}>
                            <Trash2 className="h-4 w-4" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    </Card>
                  );
                })
              )}
            </div>
          </section>
        ) : null}

        {ready && activeTab === "settle" ? (
          <section className="grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
            <Card className="rounded-[2rem] p-6">
              <h2 className="text-xl font-semibold text-slate-950">Net position</h2>
              <div className="mt-5 space-y-4">
                {stats.balances.map((balance) => (
                  <div
                    key={balance.personId}
                    className="flex items-center justify-between rounded-[1.5rem] border border-surface-border bg-[#fbf8f2] px-4 py-4"
                  >
                    <div>
                      <p className="font-medium text-slate-900">{getPersonName(balance.personId)}</p>
                      <p className="text-sm text-slate-500">
                        Paid {formatCurrency(balance.paidCents)} and owes {formatCurrency(balance.owedCents)}
                      </p>
                    </div>
                    <p
                      className={cn(
                        "text-lg font-semibold",
                        balance.balanceCents > 0 && "text-emerald-700",
                        balance.balanceCents < 0 && "text-rose-700"
                      )}
                    >
                      {formatCurrency(balance.balanceCents)}
                    </p>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="rounded-[2rem] p-6">
              <h2 className="text-xl font-semibold text-slate-950">Settlement suggestions</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                These payments settle the entire house balance in the fewest practical steps.
              </p>
              <div className="mt-5 space-y-4">
                {stats.settlements.length === 0 ? (
                  <EmptyState
                    title="Nothing outstanding"
                    description="Everyone is already balanced, so there is nothing to settle."
                  />
                ) : (
                  stats.settlements.map((settlement) => (
                    <div
                      key={`${settlement.from}-${settlement.to}`}
                      className="rounded-[1.75rem] border border-emerald-100 bg-gradient-to-r from-white to-emerald-50 p-5"
                    >
                      <p className="text-sm font-medium uppercase tracking-[0.16em] text-emerald-700">
                        Payment needed
                      </p>
                      <p className="mt-2 text-lg font-semibold text-slate-950">
                        {getPersonName(settlement.from)} pays {getPersonName(settlement.to)}
                      </p>
                      <p className="mt-2 text-2xl font-semibold text-emerald-800">
                        {formatCurrency(settlement.amountCents)}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </section>
        ) : null}
      </div>

      <Modal
        open={Boolean(editingExpense)}
        title="Edit expense"
        description="Update the details below, then save the revised split."
        onClose={() => setEditingExpense(null)}
      >
        {editingExpense ? (
          <ExpenseForm
            initialExpense={editingExpense}
            submitLabel="Save changes"
            onSubmit={handleUpdateExpense}
            onCancel={() => setEditingExpense(null)}
          />
        ) : null}
      </Modal>

      <Modal
        open={Boolean(deleteExpenseId)}
        title="Delete this expense?"
        description="This will remove the expense and recalculate all balances immediately."
        onClose={() => setDeleteExpenseId(null)}
      >
        <div className="flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setDeleteExpenseId(null)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDeleteExpense}>
            Delete expense
          </Button>
        </div>
      </Modal>

      <Modal
        open={resetOpen}
        title="Reset all house data?"
        description="This clears every saved expense from this browser. Import or export your JSON first if you want a backup."
        onClose={() => setResetOpen(false)}
      >
        <div className="flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setResetOpen(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleReset}>
            Reset everything
          </Button>
        </div>
      </Modal>
    </main>
  );
}

function SummaryPill({
  icon,
  label,
  value
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[1.5rem] border border-white/70 bg-white/75 px-4 py-4">
      <div className="flex items-center gap-3 text-sm text-slate-500">
        <span className="rounded-full bg-brand-50 p-2 text-brand-600">{icon}</span>
        <span>{label}</span>
      </div>
      <p className="mt-3 text-xl font-semibold text-slate-950">{value}</p>
    </div>
  );
}

function Badge({
  children,
  tone = "default"
}: {
  children: ReactNode;
  tone?: "default" | "muted";
}) {
  return (
    <span
      className={cn(
        "rounded-full px-3 py-1 text-xs font-semibold",
        tone === "default" && "bg-brand-50 text-brand-700",
        tone === "muted" && "bg-stone-100 text-stone-700"
      )}
    >
      {children}
    </span>
  );
}

function EmptyState({
  title,
  description
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-[1.5rem] border border-dashed border-slate-300 bg-white/70 px-5 py-8 text-center">
      <p className="font-medium text-slate-900">{title}</p>
      <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
    </div>
  );
}

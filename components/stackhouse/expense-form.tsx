"use client";

import { type FormEvent, type ReactNode, useMemo, useState } from "react";
import { Check, CircleDollarSign } from "lucide-react";
import { z } from "zod";
import { CATEGORIES, HOUSEMATES } from "@/data/stackhouse";
import { formatCurrency, fromCents, splitEqual, toCents, validateCustomSplit } from "@/lib/stackhouse";
import { cn } from "@/lib/utils";
import { Expense, ExpenseDraft, PersonId } from "@/types/stackhouse";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const baseSchema = z.object({
  title: z.string().trim().min(1, "Title is required."),
  amount: z.number().finite().positive("Amount must be greater than 0."),
  category: z.string().refine(
    (value): value is Expense["category"] =>
      CATEGORIES.includes(value as Expense["category"]),
    "Select a valid category."
  ),
  payer: z.enum(["chidera", "mario", "george"]),
  date: z.string().min(1, "Date is required."),
  splitType: z.enum(["equal", "custom"]),
  notes: z.string().optional()
});

type ExpenseFormProps = {
  initialExpense?: Expense;
  submitLabel: string;
  onSubmit: (draft: ExpenseDraft) => void;
  onCancel?: () => void;
};

type FormState = {
  title: string;
  amount: string;
  category: Expense["category"];
  payer: PersonId;
  participants: PersonId[];
  splitType: Expense["splitType"];
  customSplit: Partial<Record<PersonId, string>>;
  date: string;
  notes: string;
};

function buildInitialState(initialExpense?: Expense): FormState {
  return {
    title: initialExpense?.title ?? "",
    amount: initialExpense ? String(initialExpense.amount) : "",
    category: initialExpense?.category ?? "Groceries",
    payer: initialExpense?.payer ?? "chidera",
    participants: initialExpense?.participants ?? ["chidera", "mario", "george"],
    splitType: initialExpense?.splitType ?? "equal",
    customSplit:
      initialExpense?.customSplit
        ? Object.fromEntries(
            Object.entries(initialExpense.customSplit).map(([personId, amount]) => [
              personId,
              String(amount ?? "")
            ])
          )
        : {},
    date: initialExpense?.date ?? new Date().toISOString().slice(0, 10),
    notes: initialExpense?.notes ?? ""
  };
}

export function ExpenseForm({
  initialExpense,
  submitLabel,
  onSubmit,
  onCancel
}: ExpenseFormProps) {
  const [form, setForm] = useState<FormState>(() => buildInitialState(initialExpense));
  const [errors, setErrors] = useState<Record<string, string>>({});

  const parsedAmount = Number(form.amount);
  const equalPreview = useMemo(() => {
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0 || form.participants.length === 0) {
      return null;
    }

    return splitEqual(toCents(parsedAmount), form.participants);
  }, [form.participants, parsedAmount]);

  const selectedCustomTotal = form.participants.reduce(
    (sum, personId) => sum + toCents(Number(form.customSplit[personId] ?? 0) || 0),
    0
  );

  function updateField<Key extends keyof FormState>(key: Key, value: FormState[Key]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function toggleParticipant(personId: PersonId) {
    setForm((current) => {
      const isSelected = current.participants.includes(personId);
      const participants = isSelected
        ? current.participants.filter((participant) => participant !== personId)
        : [...current.participants, personId];

      const nextCustomSplit = { ...current.customSplit };

      if (isSelected) {
        delete nextCustomSplit[personId];
      }

      return {
        ...current,
        participants
      };
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const amount = Number(form.amount);
    const validation = baseSchema.safeParse({
      title: form.title,
      amount,
      category: form.category,
      payer: form.payer,
      date: form.date,
      splitType: form.splitType,
      notes: form.notes.trim() || undefined
    });

    if (!validation.success) {
      const fieldErrors = validation.error.flatten().fieldErrors;
      setErrors({
        title: fieldErrors.title?.[0] ?? "",
        amount: fieldErrors.amount?.[0] ?? "",
        date: fieldErrors.date?.[0] ?? ""
      });
      return;
    }

    if (form.participants.length === 0) {
      setErrors({ participants: "Select at least one participant." });
      return;
    }

    if (form.splitType === "custom") {
      const hasNegativeShare = form.participants.some(
        (personId) => (Number(form.customSplit[personId] ?? 0) || 0) < 0
      );

      if (hasNegativeShare) {
        setErrors({ customSplit: "Custom amounts cannot be negative." });
        return;
      }

      if (!validateCustomSplit(amount, form.participants, mapCustomSplit(form.customSplit))) {
        setErrors({
          customSplit: "Custom split must add up exactly to the expense amount."
        });
        return;
      }
    }

    setErrors({});

    onSubmit({
      title: form.title.trim(),
      amount,
      category: form.category,
      payer: form.payer,
      participants: [...form.participants].sort(),
      splitType: form.splitType,
      customSplit:
        form.splitType === "custom" ? mapCustomSplit(form.customSplit) : undefined,
      date: form.date,
      notes: form.notes.trim() || undefined
    });

    if (!initialExpense) {
      setForm(buildInitialState());
    }
  }

  return (
    <Card className="rounded-[2rem] border-white/80 bg-white/85 p-6">
      <form className="space-y-6" onSubmit={handleSubmit}>
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Title / description" error={errors.title}>
            <Input
              value={form.title}
              onChange={(event) => updateField("title", event.target.value)}
              placeholder="March hydro bill"
            />
          </Field>
          <Field label="Amount" error={errors.amount}>
            <div className="relative">
              <CircleDollarSign className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                className="pl-10"
                value={form.amount}
                onChange={(event) => updateField("amount", event.target.value)}
                placeholder="0.00"
              />
            </div>
          </Field>
          <Field label="Category">
            <Select
              value={form.category}
              onChange={(event) => updateField("category", event.target.value as Expense["category"])}
            >
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Paid by">
            <Select
              value={form.payer}
              onChange={(event) => updateField("payer", event.target.value as PersonId)}
            >
              {HOUSEMATES.map((housemate) => (
                <option key={housemate.id} value={housemate.id}>
                  {housemate.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Date" error={errors.date}>
            <Input
              type="date"
              value={form.date}
              onChange={(event) => updateField("date", event.target.value)}
            />
          </Field>
          <Field label="Split type">
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Equal split", value: "equal" },
                { label: "Custom split", value: "custom" }
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={cn(
                    "rounded-3xl border px-4 py-3 text-sm font-medium transition",
                    form.splitType === option.value
                      ? "border-brand-500 bg-brand-50 text-brand-700"
                      : "border-surface-border bg-white text-slate-600 hover:border-brand-200 hover:bg-brand-50/60"
                  )}
                  onClick={() => updateField("splitType", option.value as Expense["splitType"])}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </Field>
        </div>

        <Field label="Participants included in the split" error={errors.participants}>
          <div className="grid gap-3 sm:grid-cols-3">
            {HOUSEMATES.map((housemate) => {
              const checked = form.participants.includes(housemate.id);

              return (
                <button
                  key={housemate.id}
                  type="button"
                  className={cn(
                    "flex items-center justify-between rounded-3xl border px-4 py-3 text-left transition",
                    checked
                      ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                      : "border-surface-border bg-white text-slate-700 hover:border-brand-200 hover:bg-brand-50/60"
                  )}
                  onClick={() => toggleParticipant(housemate.id)}
                >
                  <span className="text-sm font-medium">{housemate.name}</span>
                  <span
                    className={cn(
                      "flex h-6 w-6 items-center justify-center rounded-full border",
                      checked
                        ? "border-emerald-500 bg-emerald-500 text-white"
                        : "border-slate-300 text-transparent"
                    )}
                  >
                    <Check className="h-4 w-4" />
                  </span>
                </button>
              );
            })}
          </div>
        </Field>

        {form.splitType === "equal" ? (
          <div className="rounded-[1.5rem] border border-emerald-100 bg-emerald-50/70 p-4">
            <p className="text-sm font-medium text-emerald-950">Equal split preview</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {form.participants.length === 0 ? (
                <p className="text-sm text-slate-500">Select at least one participant.</p>
              ) : (
                form.participants.map((personId) => (
                  <div key={personId} className="rounded-2xl bg-white/80 px-4 py-3 text-sm text-slate-700">
                    <div className="font-medium text-slate-900">
                      {HOUSEMATES.find((housemate) => housemate.id === personId)?.name}
                    </div>
                    <div className="mt-1">
                      {equalPreview ? formatCurrency(equalPreview[personId] ?? 0) : "$0.00"}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          <Field label="Custom split" error={errors.customSplit}>
            <div className="grid gap-4 md:grid-cols-3">
              {form.participants.map((personId) => (
                <div key={personId} className="rounded-[1.5rem] border border-surface-border bg-[#fbf8f2] p-4">
                  <label className="mb-2 block text-sm font-medium text-slate-900">
                    {HOUSEMATES.find((housemate) => housemate.id === personId)?.name}
                  </label>
                  <Input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.01"
                    value={form.customSplit[personId] ?? ""}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        customSplit: {
                          ...current.customSplit,
                          [personId]: event.target.value
                        }
                      }))
                    }
                    placeholder="0.00"
                  />
                </div>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-[1.5rem] border border-stone-200 bg-stone-50 px-4 py-3 text-sm">
              <span className="text-slate-600">Allocated so far</span>
              <span className="font-semibold text-slate-950">
                {formatCurrency(selectedCustomTotal)} /{" "}
                {Number.isFinite(parsedAmount) ? formatCurrency(toCents(parsedAmount)) : "$0.00"}
              </span>
            </div>
          </Field>
        )}

        <Field label="Notes (optional)">
          <Textarea
            value={form.notes}
            onChange={(event) => updateField("notes", event.target.value)}
            placeholder="Any context about this expense..."
          />
        </Field>

        <div className="flex flex-wrap items-center justify-end gap-3">
          {onCancel ? (
            <Button type="button" variant="ghost" onClick={onCancel}>
              Cancel
            </Button>
          ) : null}
          <Button type="submit">{submitLabel}</Button>
        </div>
      </form>
    </Card>
  );
}

function Field({
  label,
  error,
  children
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-900">{label}</label>
      {children}
      {error ? <p className="mt-2 text-sm text-rose-600">{error}</p> : null}
    </div>
  );
}

function mapCustomSplit(customSplit: Partial<Record<PersonId, string>>) {
  return Object.fromEntries(
    Object.entries(customSplit).map(([personId, amount]) => [
      personId,
      fromCents(toCents(Number(amount) || 0))
    ])
  ) as Partial<Record<PersonId, number>>;
}

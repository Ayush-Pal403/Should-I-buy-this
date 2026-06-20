"use client";

import { useState, FormEvent } from "react";
import VerdictStamp from "./components/VerdictStamp";

type Verdict = "BUY" | "WAIT" | "SKIP";

interface DecisionResult {
  verdict: Verdict;
  reasoning: string;
  changeMyMind: string;
}

interface FormState {
  itemName: string;
  price: string;
  monthlyBudgetLeft: string;
  goalName: string;
  goalProgress: string;
  spendingNote: string;
}

const INITIAL_FORM: FormState = {
  itemName: "",
  price: "",
  monthlyBudgetLeft: "",
  goalName: "",
  goalProgress: "",
  spendingNote: "",
};

function todayStamp(): string {
  return new Date()
    .toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    })
    .toUpperCase();
}

export default function Home() {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [result, setResult] = useState<DecisionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);

    const price = parseFloat(form.price);
    const monthlyBudgetLeft = parseFloat(form.monthlyBudgetLeft);

    if (!form.itemName.trim() || isNaN(price) || isNaN(monthlyBudgetLeft)) {
      setError("Fill in the item, price, and budget left — those three are required.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/decide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemName: form.itemName.trim(),
          price,
          monthlyBudgetLeft,
          goalName: form.goalName.trim() || undefined,
          goalProgress: form.goalProgress ? parseFloat(form.goalProgress) : undefined,
          spendingNote: form.spendingNote.trim() || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong. Try again.");
        return;
      }

      setResult(data as DecisionResult);
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  function startOver() {
    setForm(INITIAL_FORM);
    setResult(null);
    setError(null);
  }

  return (
    <main className="flex-1 flex flex-col items-center px-4 py-10 sm:py-16">
      <div className="w-full max-w-md">
        {/* Header */}
        <header className="text-center mb-8">
          <p
            className="font-mono text-xs tracking-[0.3em] mb-2"
            style={{ color: "var(--grey)" }}
          >
            {todayStamp()}
          </p>
          <h1 className="font-mono text-2xl sm:text-3xl font-bold tracking-tight">
            Should I Buy This?
          </h1>
          <p className="mt-2 text-sm" style={{ color: "var(--grey)" }}>
            A quick, honest check before you spend.
          </p>
        </header>

        {/* Receipt card */}
        <div
          className="relative rounded-md overflow-hidden"
          style={{ background: "var(--paper)", color: "var(--ink)" }}
        >
          <div className="px-6 sm:px-8 py-7">
            {!result ? (
              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <Field label="What are you buying?">
                  <input
                    type="text"
                    value={form.itemName}
                    onChange={(e) => update("itemName", e.target.value)}
                    placeholder="Noise-cancelling headphones"
                    className="receipt-input"
                    maxLength={80}
                  />
                </Field>

                <div className="grid grid-cols-2 gap-4">
                  <Field label="Price ($)">
                    <input
                      type="number"
                      inputMode="decimal"
                      value={form.price}
                      onChange={(e) => update("price", e.target.value)}
                      placeholder="120"
                      className="receipt-input"
                      min={0}
                      step="0.01"
                    />
                  </Field>
                  <Field label="Budget left this month ($)">
                    <input
                      type="number"
                      inputMode="decimal"
                      value={form.monthlyBudgetLeft}
                      onChange={(e) => update("monthlyBudgetLeft", e.target.value)}
                      placeholder="300"
                      className="receipt-input"
                      min={0}
                      step="0.01"
                    />
                  </Field>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Field label="Savings goal (optional)">
                    <input
                      type="text"
                      value={form.goalName}
                      onChange={(e) => update("goalName", e.target.value)}
                      placeholder="Japan trip"
                      className="receipt-input"
                      maxLength={40}
                    />
                  </Field>
                  <Field label="Goal funded (%)">
                    <input
                      type="number"
                      inputMode="numeric"
                      value={form.goalProgress}
                      onChange={(e) => update("goalProgress", e.target.value)}
                      placeholder="40"
                      className="receipt-input"
                      min={0}
                      max={100}
                      disabled={!form.goalName.trim()}
                    />
                  </Field>
                </div>

                <Field label="Anything going on with your spending? (optional)">
                  <textarea
                    value={form.spendingNote}
                    onChange={(e) => update("spendingNote", e.target.value)}
                    placeholder="Already went over on eating out this month"
                    className="receipt-input resize-none"
                    rows={2}
                    maxLength={200}
                  />
                </Field>

                {error && (
                  <p
                    className="text-sm font-medium"
                    style={{ color: "var(--skip)" }}
                    role="alert"
                  >
                    {error}
                  </p>
                )}

                <button type="submit" disabled={loading} className="receipt-button">
                  {loading ? "Thinking it over…" : "Get the verdict"}
                </button>
              </form>
            ) : (
              <ResultView form={form} result={result} onStartOver={startOver} />
            )}
          </div>

          {/* Perforated edge */}
          <PerforatedEdge />
        </div>

        <p className="text-center text-xs mt-6 font-mono" style={{ color: "var(--grey)" }}>
          Built with Gemini · no accounts, nothing saved
        </p>
      </div>
    </main>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span
        className="font-mono text-[11px] uppercase tracking-[0.1em]"
        style={{ color: "var(--grey)" }}
      >
        {label}
      </span>
      {children}
    </label>
  );
}

function PerforatedEdge() {
  return (
    <div
      className="h-3 w-full"
      style={{
        backgroundImage:
          "radial-gradient(circle at center, var(--ink) 2.5px, transparent 2.5px)",
        backgroundSize: "14px 14px",
        backgroundPosition: "center",
      }}
      aria-hidden="true"
    />
  );
}

function ResultView({
  form,
  result,
  onStartOver,
}: {
  form: FormState;
  result: DecisionResult;
  onStartOver: () => void;
}) {
  return (
    <div className="flex flex-col gap-5">
      <div
        className="flex items-baseline justify-between font-mono text-sm border-b pb-3"
        style={{ borderColor: "var(--paper-dim)" }}
      >
        <span>{form.itemName}</span>
        <span className="font-bold">${parseFloat(form.price).toFixed(2)}</span>
      </div>

      <div className="flex justify-center py-2">
        <VerdictStamp verdict={result.verdict} />
      </div>

      <div className="flex flex-col gap-1">
        <span
          className="font-mono text-[11px] uppercase tracking-[0.1em]"
          style={{ color: "var(--grey)" }}
        >
          Why
        </span>
        <p className="text-sm leading-relaxed">{result.reasoning}</p>
      </div>

      <div className="flex flex-col gap-1">
        <span
          className="font-mono text-[11px] uppercase tracking-[0.1em]"
          style={{ color: "var(--grey)" }}
        >
          What would change this
        </span>
        <p className="text-sm leading-relaxed" style={{ color: "var(--grey)" }}>
          {result.changeMyMind}
        </p>
      </div>

      <button onClick={onStartOver} className="receipt-button-secondary mt-2">
        Check another purchase
      </button>
    </div>
  );
}

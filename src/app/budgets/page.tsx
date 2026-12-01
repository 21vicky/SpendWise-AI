
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Wallet,
  TrendingUp,
  AlertTriangle,
  Pencil,
  Trash2,
  X,
  Target,
} from "lucide-react";
import type { Transaction } from "../components/types";

type Budget = {
  id: string;
  category: string;
  limit: number;
  month: string;
};

const STORAGE_KEY = "spendwise-budgets";
const TRANSACTION_KEY = "spendwise-transactions";

const formatCurrency = (amount: number) =>
  `₹${amount.toLocaleString("en-IN")}`;

export default function BudgetsPage() {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);

  const [category, setCategory] = useState("Shopping");
  const [limit, setLimit] = useState("");
  const [month, setMonth] = useState(
    new Date().toISOString().slice(0, 7)
  );

  useEffect(() => {
    try {
      const savedBudgets = localStorage.getItem(STORAGE_KEY);
      const savedTransactions = localStorage.getItem(TRANSACTION_KEY);

      if (savedBudgets) {
        const parsed = JSON.parse(savedBudgets);
        if (Array.isArray(parsed)) setBudgets(parsed);
      }

      if (savedTransactions) {
        const parsed = JSON.parse(savedTransactions);
        if (Array.isArray(parsed)) setTransactions(parsed);
      }
    } catch {
      console.error("Unable to load saved finance data.");
    }

    setIsLoaded(true);
  }, []);

  function saveBudgets(updated: Budget[]) {
    setBudgets(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }

  const categories = useMemo(() => {
    const transactionCategories = transactions
      .filter((t) => t.type === "expense")
      .map((t) => t.category);

    return [...new Set([
      "Shopping",
      "Food",
      "Transport",
      "Utilities",
      "Entertainment",
      "Health",
      "Education",
      "Rent",
      "Other",
      ...transactionCategories,
    ])].sort();
  }, [transactions]);

  function getSpent(budget: Budget) {
    return transactions
      .filter((transaction) => {
        return (
          transaction.type === "expense" &&
          transaction.category.toLowerCase() ===
            budget.category.toLowerCase() &&
          transaction.date.slice(0, 7) === budget.month
        );
      })
      .reduce((total, transaction) => total + transaction.amount, 0);
  }

  function openAddModal() {
    setEditingBudget(null);
    setCategory(categories[0] || "Shopping");
    setLimit("");
    setMonth(new Date().toISOString().slice(0, 7));
    setIsModalOpen(true);
  }

  function openEditModal(budget: Budget) {
    setEditingBudget(budget);
    setCategory(budget.category);
    setLimit(budget.limit.toString());
    setMonth(budget.month);
    setIsModalOpen(true);
  }

  function handleSaveBudget(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const amount = Number(limit);

    if (!Number.isFinite(amount) || amount <= 0) {
      alert("Please enter a valid budget amount.");
      return;
    }

    const duplicate = budgets.some(
      (budget) =>
        budget.category.toLowerCase() === category.toLowerCase() &&
        budget.month === month &&
        budget.id !== editingBudget?.id
    );

    if (duplicate) {
      alert("A budget already exists for this category and month.");
      return;
    }

    if (editingBudget) {
      const updated = budgets.map((budget) =>
        budget.id === editingBudget.id
          ? { ...budget, category, limit: amount, month }
          : budget
      );
      saveBudgets(updated);
    } else {
      const newBudget: Budget = {
        id: crypto.randomUUID(),
        category,
        limit: amount,
        month,
      };
      saveBudgets([newBudget, ...budgets]);
    }

    setIsModalOpen(false);
    setEditingBudget(null);
  }

  function handleDeleteBudget(id: string) {
    if (!window.confirm("Delete this budget?")) return;
    saveBudgets(budgets.filter((budget) => budget.id !== id));
  }

  const totalLimit = budgets.reduce(
    (total, budget) => total + budget.limit,
    0
  );

  const totalSpent = budgets.reduce(
    (total, budget) => total + getSpent(budget),
    0
  );

  const remaining = totalLimit - totalSpent;

  const summaryCards = [
    {
      title: "Total Budget",
      value: formatCurrency(totalLimit),
      icon: Wallet,
      color: "text-indigo-600",
      bg: "bg-indigo-50",
    },
    {
      title: "Total Spent",
      value: formatCurrency(totalSpent),
      icon: TrendingUp,
      color: "text-rose-600",
      bg: "bg-rose-50",
    },
    {
      title: "Remaining Budget",
      value: formatCurrency(remaining),
      icon: Target,
      color: remaining < 0 ? "text-rose-600" : "text-emerald-600",
      bg: remaining < 0 ? "bg-rose-50" : "bg-emerald-50",
    },
    {
      title: "Budget Categories",
      value: budgets.length.toString(),
      icon: AlertTriangle,
      color: "text-violet-600",
      bg: "bg-violet-50",
    },
  ];

  if (!isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-5 text-slate-900 dark:bg-slate-950 dark:text-slate-100 sm:p-8">

      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Budgets
          </h1>
          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Plan your spending and stay in control of your money.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          <Plus size={19} />
          Create Budget
        </button>
      </div>

      {/* Summary */}
      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  {card.title}
                </p>
                <div className={`rounded-xl p-3 ${card.bg} ${card.color}`}>
                  <Icon size={21} />
                </div>
              </div>
              <h2 className="mt-4 text-2xl font-bold text-slate-900 dark:text-slate-100">
                {card.value}
              </h2>
            </div>
          );
        })}
      </div>

      {/* Budget List */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            Your Monthly Budgets
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Track category-wise spending against your limits.
          </p>
        </div>

        {budgets.length === 0 ? (
          <div className="py-16 text-center">
            <div className="mx-auto mb-4 w-fit rounded-2xl bg-indigo-50 p-4 text-indigo-500 dark:bg-indigo-950 dark:text-indigo-300">
              <Wallet size={32} />
            </div>
            <h3 className="font-semibold text-slate-800 dark:text-slate-200">
              No budgets created yet
            </h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Create your first budget to start tracking expenses.
            </p>
            <button
              onClick={openAddModal}
              className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Create Your First Budget
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {budgets.map((budget) => {
              const spent = getSpent(budget);
              const percentage =
                budget.limit > 0
                  ? (spent / budget.limit) * 100
                  : 0;
              const progress = Math.min(percentage, 100);
              const exceeded = spent > budget.limit;
              const warning = percentage >= 80;

              return (
                <div
                  key={budget.id}
                  className="rounded-2xl border border-slate-200 p-5 transition hover:border-indigo-200 hover:shadow-md dark:border-slate-800 dark:hover:border-indigo-800"
                >
                  <div className="mb-4 flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                        {budget.category}
                      </h3>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        {new Date(
                          budget.month + "-01T00:00:00"
                        ).toLocaleDateString("en-IN", {
                          month: "long",
                          year: "numeric",
                        })}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => openEditModal(budget)}
                        title="Edit budget"
                        className="rounded-lg p-2 text-indigo-600 hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-indigo-950"
                      >
                        <Pencil size={17} />
                      </button>
                      <button
                        onClick={() => handleDeleteBudget(budget.id)}
                        title="Delete budget"
                        className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-950"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>

                  <div className="mb-3 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Spent</p>
                      <p className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">
                        {formatCurrency(spent)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-slate-500 dark:text-slate-400">Budget limit</p>
                      <p className="mt-1 font-semibold text-slate-700 dark:text-slate-300">
                        {formatCurrency(budget.limit)}
                      </p>
                    </div>
                  </div>

                  <div className="h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        exceeded
                          ? "bg-rose-500"
                          : warning
                            ? "bg-amber-500"
                            : "bg-indigo-600"
                      }`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`text-sm font-semibold ${
                        exceeded
                          ? "text-rose-600"
                          : warning
                            ? "text-amber-600"
                            : "text-indigo-600 dark:text-indigo-300"
                      }`}
                    >
                      {percentage.toFixed(1)}% used
                    </span>

                    <span
                      className={`text-sm font-medium ${
                        exceeded ? "text-rose-600" : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {exceeded
                        ? `${formatCurrency(spent - budget.limit)} over budget`
                        : `${formatCurrency(budget.limit - spent)} remaining`}
                    </span>
                  </div>

                  {warning && (
                    <p
                      className={`mt-3 text-xs font-medium ${
                        exceeded ? "text-rose-600" : "text-amber-600"
                      }`}
                    >
                      {exceeded
                        ? "You have exceeded this budget."
                        : "You have used 80% or more of this budget."}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                {editingBudget ? "Edit Budget" : "Create Budget"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveBudget} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Category
                </label>
                <select
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Monthly Limit (₹)
                </label>
                <input
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={limit}
                  onChange={(e) => setLimit(e.target.value)}
                  placeholder="e.g. 10000"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Budget Month
                </label>
                <input
                  required
                  type="month"
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                  {editingBudget ? "Save Changes" : "Create Budget"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

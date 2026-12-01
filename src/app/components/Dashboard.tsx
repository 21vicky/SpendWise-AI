"use client";

import { useEffect, useState } from "react";
import AddTransaction from "./AddTransaction";
import RecentTransactions from "./RecentTransactions";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  X,
} from "lucide-react";
import type { Transaction } from "./types";

const initialTransactions: Transaction[] = [
  {
    id: "1",
    name: "Monthly Salary",
    category: "Salary",
    date: "2026-11-28",
    amount: 45000,
    type: "income",
  },
  {
    id: "2",
    name: "Grocery Shopping",
    category: "Food",
    date: "2026-11-27",
    amount: 2500,
    type: "expense",
  },
  {
    id: "3",
    name: "Electricity Bill",
    category: "Utilities",
    date: "2026-11-25",
    amount: 1200,
    type: "expense",
  },
  {
    id: "4",
    name: "Freelance Work",
    category: "Other Income",
    date: "2026-11-23",
    amount: 5000,
    type: "income",
  },
];

const inputStyle =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500";

type EditModalProps = {
  transaction: Transaction;
  onClose: () => void;
  onSave: (updated: Transaction) => void;
};

function EditTransactionModal({
  transaction,
  onClose,
  onSave,
}: EditModalProps) {
  const [name, setName] = useState(transaction.name);
  const [amount, setAmount] = useState(String(transaction.amount));
  const [category, setCategory] = useState(transaction.category);
  const [date, setDate] = useState(transaction.date);
  const [type, setType] = useState<"income" | "expense">(
    transaction.type
  );

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const parsedAmount = Number(amount);

    if (
      !name.trim() ||
      !Number.isFinite(parsedAmount) ||
      parsedAmount <= 0 ||
      !date ||
      !category.trim()
    ) {
      alert("Please enter valid transaction details.");
      return;
    }

    onSave({
      ...transaction,
      name: name.trim(),
      amount: parsedAmount,
      category: category.trim(),
      date,
      type,
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md animate-[modalIn_0.25s_ease-out] rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              Edit Transaction
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Update your transaction details
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setType("income")}
              className={`rounded-xl border py-3 text-sm font-semibold transition ${
                type === "income"
                  ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                  : "border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
              }`}
            >
              Income
            </button>

            <button
              type="button"
              onClick={() => setType("expense")}
              className={`rounded-xl border py-3 text-sm font-semibold transition ${
                type === "expense"
                  ? "border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                  : "border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
              }`}
            >
              Expense
            </button>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Transaction Name
            </label>
            <input
              className={inputStyle}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Grocery Shopping"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Amount (₹)
            </label>
            <input
              className={inputStyle}
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Category
            </label>
            <input
              className={inputStyle}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g. Food"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Date
            </label>
            <input
              className={inputStyle}
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="flex-1 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-700"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [transactions, setTransactions] =
    useState<Transaction[]>(initialTransactions);

  const [isLoaded, setIsLoaded] = useState(false);

  const [editingTransaction, setEditingTransaction] =
    useState<Transaction | null>(null);

  // Load saved transactions before displaying dashboard
  useEffect(() => {
    const saved = localStorage.getItem("spendwise-transactions");

    if (saved) {
      try {
        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          setTransactions(parsed);
        }
      } catch {
        localStorage.removeItem("spendwise-transactions");
      }
    }

    setIsLoaded(true);
  }, []);

  function saveTransactions(updated: Transaction[]) {
    setTransactions(updated);

    localStorage.setItem(
      "spendwise-transactions",
      JSON.stringify(updated)
    );
  }

  function handleAddTransaction(
    transaction: Omit<Transaction, "id">
  ) {
    const updatedTransactions = [
      { ...transaction, id: Date.now().toString() },
      ...transactions,
    ];

    saveTransactions(updatedTransactions);
  }

  function handleEditTransaction(updated: Transaction) {
    const updatedTransactions = transactions.map((transaction) =>
      transaction.id === updated.id ? updated : transaction
    );

    saveTransactions(updatedTransactions);
    setEditingTransaction(null);
  }

  function handleDeleteTransaction(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this transaction?"
    );

    if (!confirmed) return;

    const updatedTransactions = transactions.filter(
      (transaction) => transaction.id !== id
    );

    saveTransactions(updatedTransactions);
  }

  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((total, t) => total + t.amount, 0);

  const totalExpenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((total, t) => total + t.amount, 0);

  const balance = totalIncome - totalExpenses;

  const stats = [
    {
      title: "Total Balance",
      amount: balance,
      icon: Wallet,
      color: "text-indigo-600",
      bg: "bg-indigo-50",
    },
    {
      title: "Total Income",
      amount: totalIncome,
      icon: TrendingUp,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      title: "Total Expenses",
      amount: totalExpenses,
      icon: TrendingDown,
      color: "text-rose-600",
      bg: "bg-rose-50",
    },
    {
      title: "Total Savings",
      amount: balance,
      icon: PiggyBank,
      color: "text-violet-600",
      bg: "bg-violet-50",
    },
  ];

  // Prevent initial demo data from flashing on refresh
  if (!isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-5 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100 sm:p-8">
      <div className="animate-[fadeIn_0.5s_ease-out]">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Dashboard
        </h1>

        <p className="mt-2 text-slate-500 dark:text-slate-400">
          Welcome to your personal finance overview.
        </p>
      </div>

      <AddTransaction onAdd={handleAddTransaction} />

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              style={{ animationDelay: `${index * 100}ms` }}
              className="animate-[fadeIn_0.5s_ease-out_both] rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  {stat.title}
                </p>

                <div className={`rounded-xl p-3 ${stat.bg} ${stat.color}`}>
                  <Icon size={22} />
                </div>
              </div>

              <h2 className="mt-5 text-2xl font-bold text-slate-900 dark:text-slate-100">
                ₹{stat.amount.toLocaleString("en-IN")}
              </h2>
            </div>
          );
        })}
      </div>

      <RecentTransactions
        transactions={transactions}
        onEdit={setEditingTransaction}
        onDelete={handleDeleteTransaction}
      />

      {editingTransaction && (
        <EditTransactionModal
          transaction={editingTransaction}
          onClose={() => setEditingTransaction(null)}
          onSave={handleEditTransaction}
        />
      )}

      <style jsx global>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes modalIn {
          from {
            opacity: 0;
            transform: translateY(15px) scale(0.97);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>
    </div>
  );
}

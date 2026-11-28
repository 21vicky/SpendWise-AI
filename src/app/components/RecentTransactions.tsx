
"use client";

import {
  ArrowDownLeft,
  ArrowUpRight,
  Pencil,
  Trash2,
  ReceiptText,
} from "lucide-react";
import type { Transaction } from "./types";

type Props = {
  transactions: Transaction[];
  onEdit: (transaction: Transaction) => void;
  onDelete: (id: string) => void;
};

export default function RecentTransactions({
  transactions,
  onEdit,
  onDelete,
}: Props) {
  return (
    <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow duration-300 hover:shadow-md">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-6">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Recent Transactions
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Track where your money goes
          </p>
        </div>

        <div className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-600">
          {transactions.length} Transactions
        </div>
      </div>

      {/* Transaction List */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] text-left">
          <thead className="bg-slate-50">
            <tr className="text-xs uppercase tracking-wider text-slate-500">
              <th className="px-6 py-4 font-semibold">Transaction</th>
              <th className="px-6 py-4 font-semibold">Category</th>
              <th className="px-6 py-4 font-semibold">Date</th>
              <th className="px-6 py-4 text-right font-semibold">Amount</th>
              <th className="px-6 py-4 text-center font-semibold">Actions</th>
            </tr>
          </thead>

          <tbody>
            {transactions.map((transaction) => (
              <tr
                key={transaction.id}
                className="group border-b border-slate-100 transition-colors duration-200 hover:bg-indigo-50/40 last:border-0"
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`rounded-xl p-3 transition-transform duration-200 group-hover:scale-110 ${
                        transaction.type === "income"
                          ? "bg-emerald-50 text-emerald-600"
                          : "bg-rose-50 text-rose-600"
                      }`}
                    >
                      {transaction.type === "income" ? (
                        <ArrowDownLeft size={19} />
                      ) : (
                        <ArrowUpRight size={19} />
                      )}
                    </div>

                    <span className="font-semibold text-slate-800">
                      {transaction.name}
                    </span>
                  </div>
                </td>

                <td className="px-6 py-4">
                  <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                    {transaction.category}
                  </span>
                </td>

                <td className="px-6 py-4 text-sm text-slate-500">
                  {new Date(
                    transaction.date + "T00:00:00"
                  ).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </td>

                <td
                  className={`px-6 py-4 text-right font-bold ${
                    transaction.type === "income"
                      ? "text-emerald-600"
                      : "text-rose-600"
                  }`}
                >
                  {transaction.type === "income" ? "+" : "-"}₹
                  {transaction.amount.toLocaleString("en-IN")}
                </td>

                <td className="px-6 py-4">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => onEdit(transaction)}
                      title="Edit transaction"
                      className="rounded-lg p-2 text-slate-400 transition-all duration-200 hover:scale-110 hover:bg-indigo-100 hover:text-indigo-600"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      onClick={() => onDelete(transaction.id)}
                      title="Delete transaction"
                      className="rounded-lg p-2 text-slate-400 transition-all duration-200 hover:scale-110 hover:bg-rose-100 hover:text-rose-600"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {transactions.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-16 text-center">
                  <div className="mx-auto flex max-w-xs flex-col items-center">
                    <div className="mb-4 rounded-2xl bg-indigo-50 p-4 text-indigo-500">
                      <ReceiptText size={30} />
                    </div>
                    <h3 className="font-semibold text-slate-800">
                      No transactions yet
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Your transactions will appear here when you add them.
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

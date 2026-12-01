"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from "recharts";
import { Transaction } from "../components/types";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
} from "lucide-react";

const COLORS = [
  "#6366f1",
  "#06b6d4",
  "#f59e0b",
  "#ec4899",
  "#10b981",
  "#8b5cf6",
  "#f97316",
  "#64748b",
];

const formatCurrency = (amount: number) =>
  `₹${amount.toLocaleString("en-IN", {
    maximumFractionDigits: 0,
  })}`;

export default function AnalyticsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("spendwise-transactions");

      if (saved) {
        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          setTransactions(parsed);
        }
      }
    } catch (error) {
      console.error("Unable to load transactions:", error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  const totals = useMemo(() => {
    const income = transactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    const expenses = transactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    return {
      income,
      expenses,
      balance: income - expenses,
    };
  }, [transactions]);

  const monthlyData = useMemo(() => {
    const months = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - i);

      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const key = `${year}-${month}`;

      const monthTransactions = transactions.filter(
        (t) => t.date?.slice(0, 7) === key
      );

      const income = monthTransactions
        .filter((t) => t.type === "income")
        .reduce((sum, t) => sum + Number(t.amount || 0), 0);

      const expenses = monthTransactions
        .filter((t) => t.type === "expense")
        .reduce((sum, t) => sum + Number(t.amount || 0), 0);

      months.push({
        month: date.toLocaleString("en-IN", { month: "short" }),
        income,
        expenses,
      });
    }

    return months;
  }, [transactions]);

  const categoryData = useMemo(() => {
    const categoryTotals: Record<string, number> = {};

    transactions
      .filter((t) => t.type === "expense")
      .forEach((t) => {
        const category = t.category || "Other";
        categoryTotals[category] =
          (categoryTotals[category] || 0) + Number(t.amount || 0);
      });

    return Object.entries(categoryTotals)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [transactions]);

  if (!isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-5 text-slate-900 dark:bg-slate-950 dark:text-slate-100 md:p-8">
      <div className="mx-auto max-w-7xl space-y-8">

        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">
            Analytics
          </h1>
          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Understand your spending habits and financial performance.
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

          <SummaryCard
            title="Total Income"
            amount={totals.income}
            icon={<TrendingUp size={22} />}
            color="text-emerald-600"
            bg="bg-emerald-100"
          />

          <SummaryCard
            title="Total Expenses"
            amount={totals.expenses}
            icon={<TrendingDown size={22} />}
            color="text-rose-600"
            bg="bg-rose-100"
          />

          <SummaryCard
            title="Net Balance"
            amount={totals.balance}
            icon={<Wallet size={22} />}
            color="text-indigo-600"
            bg="bg-indigo-100"
          />

          <SummaryCard
            title="Transactions"
            amount={transactions.length}
            icon={<PiggyBank size={22} />}
            color="text-amber-600"
            bg="bg-amber-100"
            isCount
          />

        </div>

        {/* Income vs Expenses */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-6">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
              Income vs Expenses
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Your financial activity over the last 6 months
            </p>
          </div>

          {transactions.length === 0 ? (
            <EmptyChart />
          ) : (
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
                <XAxis dataKey="month" tick={{ fill: "var(--chart-label)" }} axisLine={{ stroke: "var(--chart-grid)" }} tickLine={{ stroke: "var(--chart-grid)" }} />
                <YAxis tick={{ fill: "var(--chart-label)" }} axisLine={{ stroke: "var(--chart-grid)" }} tickLine={{ stroke: "var(--chart-grid)" }} />
                <Tooltip formatter={(value) => formatCurrency(Number(value))} contentStyle={{ backgroundColor: "var(--chart-tooltip-bg)", borderColor: "var(--chart-grid)", borderRadius: "12px", color: "var(--foreground)" }} labelStyle={{ color: "var(--foreground)" }} itemStyle={{ color: "var(--foreground)" }} />
                <Legend wrapperStyle={{ color: "var(--chart-label)" }} />
                <Bar
                  dataKey="income"
                  name="Income"
                  fill="#10b981"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="expenses"
                  name="Expenses"
                  fill="#f43f5e"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Category and Spending Trend */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

          {/* Expense Breakdown */}
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-6">
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
              Expense Breakdown
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Where your money goes
            </p>

            {categoryData.length === 0 ? (
              <EmptyChart />
            ) : (
              <>
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={95}
                      paddingAngle={4}
                    >
                      {categoryData.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => formatCurrency(Number(value))}
                      contentStyle={{ backgroundColor: "var(--chart-tooltip-bg)", borderColor: "var(--chart-grid)", borderRadius: "12px", color: "var(--foreground)" }}
                      labelStyle={{ color: "var(--foreground)" }}
                      itemStyle={{ color: "var(--foreground)" }}
                    />
                    <Legend wrapperStyle={{ color: "var(--chart-label)" }} />
                  </PieChart>
                </ResponsiveContainer>

                <div className="mt-4 space-y-3">
                  {categoryData.map((category, index) => (
                    <div
                      key={category.name}
                      className="flex items-center justify-between text-sm"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{
                            backgroundColor:
                              COLORS[index % COLORS.length],
                          }}
                        />
                        <span className="text-slate-600 dark:text-slate-300">
                          {category.name}
                        </span>
                      </div>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {formatCurrency(category.value)}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Spending Trend */}
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-6">
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
              Spending Trend
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Track your monthly expenses
            </p>

            {transactions.length === 0 ? (
              <EmptyChart />
            ) : (
              <ResponsiveContainer width="100%" height={320}>
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
                  <XAxis dataKey="month" tick={{ fill: "var(--chart-label)" }} axisLine={{ stroke: "var(--chart-grid)" }} tickLine={{ stroke: "var(--chart-grid)" }} />
                  <YAxis tick={{ fill: "var(--chart-label)" }} axisLine={{ stroke: "var(--chart-grid)" }} tickLine={{ stroke: "var(--chart-grid)" }} />
                  <Tooltip
                    formatter={(value) => formatCurrency(Number(value))}
                    contentStyle={{ backgroundColor: "var(--chart-tooltip-bg)", borderColor: "var(--chart-grid)", borderRadius: "12px", color: "var(--foreground)" }}
                    labelStyle={{ color: "var(--foreground)" }}
                    itemStyle={{ color: "var(--foreground)" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="expenses"
                    name="Expenses"
                    stroke="#6366f1"
                    strokeWidth={3}
                    dot={{ r: 5 }}
                    activeDot={{ r: 7 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>

        </div>

        <p className="pb-4 text-center text-xs text-slate-400 dark:text-slate-500">
          Analytics are calculated from your saved transactions.
        </p>

      </div>
    </div>
  );
}

type SummaryCardProps = {
  title: string;
  amount: number;
  icon: React.ReactNode;
  color: string;
  bg: string;
  isCount?: boolean;
};

function SummaryCard({
  title,
  amount,
  icon,
  color,
  bg,
  isCount = false,
}: SummaryCardProps) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
        <div className={`rounded-xl p-3 ${bg} ${color}`}>
          {icon}
        </div>
      </div>
      <h3 className="mt-4 text-2xl font-bold text-slate-800 dark:text-slate-100">
        {isCount ? amount : formatCurrency(amount)}
      </h3>
    </div>
  );
}

function EmptyChart() {
  return (
    <div className="flex h-[280px] flex-col items-center justify-center text-center">
      <Wallet size={38} className="mb-3 text-slate-300 dark:text-slate-600" />
      <p className="font-medium text-slate-600 dark:text-slate-300">
        No expense data yet
      </p>
      <p className="mt-1 text-sm text-slate-400 dark:text-slate-500">
        Add transactions to see your analytics.
      </p>
    </div>
  );
}


"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
  ChartNoAxesCombined,
  Settings,
  Brain,
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard, href: "/" },
  { name: "Transactions", icon: ArrowLeftRight, href: "/transactions" },
  { name: "Budgets", icon: Wallet, href: "/budgets" },
  { name: "Analytics", icon: ChartNoAxesCombined, href: "/analytics" },
  { name: "Settings", icon: Settings, href: "/settings" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="min-h-screen w-64 shrink-0 border-r border-slate-200 bg-white p-6">
      {/* Branding */}
      <Link href="/" className="mb-10 flex items-center gap-3">
        <div className="rounded-xl bg-indigo-600 p-2 text-white shadow-md shadow-indigo-200 transition-transform duration-300 hover:rotate-6 hover:scale-110">
          <Brain size={24} />
        </div>

        <h2 className="text-xl font-bold tracking-tight text-slate-900">
          SpendWise AI
        </h2>
      </Link>

      {/* Navigation */}
      <nav className="space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`group flex items-center gap-3 rounded-xl px-4 py-3 transition-all duration-200 ${
                isActive
                  ? "bg-indigo-50 font-semibold text-indigo-700 shadow-sm"
                  : "text-slate-600 hover:translate-x-1 hover:bg-slate-50 hover:text-indigo-600"
              }`}
            >
              <Icon
                size={20}
                className={`transition-transform duration-200 ${
                  isActive
                    ? "text-indigo-600"
                    : "group-hover:scale-110"
                }`}
              />

              <span className="font-medium">{item.name}</span>

              {isActive && (
                <span className="ml-auto h-2 w-2 rounded-full bg-indigo-600" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="mt-12 rounded-xl bg-gradient-to-br from-indigo-50 to-violet-50 p-4">
        <p className="text-sm font-semibold text-indigo-900">
          Spend smarter.
        </p>
        <p className="mt-1 text-xs leading-relaxed text-indigo-600">
          Your money, your control. Make every rupee count.
        </p>
      </div>
    </aside>
  );
}

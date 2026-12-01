
"use client";

import { useEffect, useState } from "react";
import { useTheme } from "../components/ThemeProvider";
import {
  User,
  Palette,
  Globe,
  Bell,
  Download,
  Trash2,
  Save,
  Settings as SettingsIcon,
} from "lucide-react";

type Preferences = {
  name: string;
  email: string;
  currency: string;
  dateFormat: string;
  theme: "Light" | "Dark";
  notifications: boolean;
};

const DEFAULT_SETTINGS: Preferences = {
  name: "",
  email: "",
  currency: "INR",
  dateFormat: "DD/MM/YYYY",
  theme: "Light",
  notifications: true,
};

const currencySymbols: Record<string, string> = {
  INR: "₹",
  USD: "$",
  EUR: "€",
};

export default function SettingsPage() {
  const { setTheme } = useTheme();

  const [settings, setSettings] =
    useState<Preferences>(DEFAULT_SETTINGS);

  const [isLoaded, setIsLoaded] = useState(false);
  const [message, setMessage] = useState("");
  const [nameError, setNameError] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("spendwise-settings");

      if (saved) {
        const parsed = JSON.parse(saved);

        setSettings({
          ...DEFAULT_SETTINGS,
          ...parsed,
          theme: parsed.theme === "Dark" ? "Dark" : "Light",
        });
      }
    } catch (error) {
      console.error("Unable to load settings:", error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  const updateSetting = (
    key: keyof Preferences,
    value: string | boolean
  ) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const saveSettings = () => {
    const name = settings.name.trim();

    if (!name) {
      setNameError("Profile name is required.");
      setMessage("");
      return;
    }

    const updatedSettings = {
      ...settings,
      name,
    };

    try {
      localStorage.setItem(
        "spendwise-settings",
        JSON.stringify(updatedSettings)
      );

      setSettings(updatedSettings);
      setTheme(updatedSettings.theme);
      setNameError("");
      setMessage("Settings saved successfully!");

      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      console.error("Unable to save settings:", error);
      setMessage("Unable to save settings.");
    }
  };

  const exportCSV = () => {
    const saved = localStorage.getItem("spendwise-transactions");

    if (!saved) {
      alert("No transactions available to export.");
      return;
    }

    try {
      const transactions = JSON.parse(saved);

      if (!Array.isArray(transactions) || transactions.length === 0) {
        alert("No transactions available to export.");
        return;
      }

      const headers = ["Name", "Category", "Date", "Amount", "Type"];

      const rows = transactions.map((t) =>
        [t.name, t.category, t.date, t.amount, t.type]
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      );

      const csv = [headers.join(","), ...rows].join("\n");

      const blob = new Blob(["\uFEFF" + csv], {
        type: "text/csv;charset=utf-8;",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "spendwise-transactions.csv";
      link.click();

      URL.revokeObjectURL(url);
    } catch {
      alert("Unable to export transactions.");
    }
  };

  const clearData = () => {
    const confirmed = window.confirm(
      "Are you sure? This will permanently delete your saved transactions and budgets from this browser."
    );

    if (!confirmed) return;

    localStorage.removeItem("spendwise-transactions");
    localStorage.removeItem("spendwise-budgets");

    alert("Transactions and budgets cleared. Refresh the page.");
  };

  if (!isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-5 text-slate-800 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100 md:p-8">
      <div className="mx-auto max-w-5xl space-y-8">

        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">
            Settings
          </h1>
          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Customize your SpendWise AI experience.
          </p>
        </div>

        {message && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
            {message}
          </div>
        )}

        {/* Profile */}
        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <SectionTitle
            icon={<User size={21} />}
            title="Profile Settings"
            description="Manage your personal information."
          />

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            <InputField
              label="Full Name"
              value={settings.name}
              placeholder="Enter your name"
              onChange={(value) => {
                updateSetting("name", value);
                if (value.trim()) setNameError("");
              }}
              error={nameError}
              required
            />

            <InputField
              label="Email Address"
              value={settings.email}
              placeholder="Enter your email"
              onChange={(value) => updateSetting("email", value)}
              type="email"
            />
          </div>
        </section>

        {/* Appearance */}
        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <SectionTitle
            icon={<Palette size={21} />}
            title="Appearance"
            description="Choose your preferred application theme."
          />

          <div className="mt-5">
            <label className="mb-2 block text-sm font-semibold">
              Theme
            </label>

            <select
              value={settings.theme}
              onChange={(e) =>
                updateSetting("theme", e.target.value as "Light" | "Dark")
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white md:max-w-sm"
            >
              <option value="Light">Light Mode</option>
              <option value="Dark">Dark Mode</option>
            </select>

            <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
              Theme changes apply across the application after you save settings.
            </p>
          </div>
        </section>

        {/* Regional Preferences */}
        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <SectionTitle
            icon={<Globe size={21} />}
            title="Regional Preferences"
            description="Set your currency and date format."
          />

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Currency
              </label>

              <select
                value={settings.currency}
                onChange={(e) => updateSetting("currency", e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="INR">INR - Indian Rupee (₹)</option>
                <option value="USD">USD - US Dollar ($)</option>
                <option value="EUR">EUR - Euro (€)</option>
              </select>

              <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
                Selected symbol: {currencySymbols[settings.currency]}
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Date Format
              </label>

              <select
                value={settings.dateFormat}
                onChange={(e) => updateSetting("dateFormat", e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                <option value="YYYY-MM-DD">YYYY-MM-DD</option>
              </select>
            </div>
          </div>
        </section>

        {/* Notifications */}
        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <SectionTitle
            icon={<Bell size={21} />}
            title="Notifications"
            description="Manage your notification preferences."
          />

          <label className="mt-6 flex cursor-pointer items-center justify-between gap-4">
            <div>
              <p className="font-semibold">
                Enable Notifications
              </p>
              <p className="mt-1 text-sm text-slate-400 dark:text-slate-500">
                Save your notification preference.
              </p>
            </div>

            <input
              type="checkbox"
              checked={settings.notifications}
              onChange={(e) =>
                updateSetting("notifications", e.target.checked)
              }
              className="h-5 w-5 accent-indigo-600"
            />
          </label>
        </section>

        {/* Data Management */}
        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <SectionTitle
            icon={<SettingsIcon size={21} />}
            title="Data Management"
            description="Export or clear your locally stored data."
          />

          <div className="mt-6 flex flex-col gap-4 sm:flex-row">
            <button
              onClick={exportCSV}
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700"
            >
              <Download size={18} />
              Export Transactions CSV
            </button>

            <button
              onClick={clearData}
              className="flex items-center justify-center gap-2 rounded-xl border border-rose-200 px-5 py-3 font-semibold text-rose-600 transition hover:bg-rose-50 dark:border-rose-900 dark:text-rose-400 dark:hover:bg-rose-950"
            >
              <Trash2 size={18} />
              Clear Local Data
            </button>
          </div>
        </section>

        {/* Save */}
        <div className="flex justify-end pb-5">
          <button
            onClick={saveSettings}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-7 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Save size={18} />
            Save Settings
          </button>
        </div>

      </div>
    </div>
  );
}

function SectionTitle({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-center gap-4">
      <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
        {icon}
      </div>
      <div>
        <h2 className="font-bold">{title}</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {description}
        </p>
      </div>
    </div>
  );
}

function InputField({
  label,
  value,
  placeholder,
  onChange,
  type = "text",
  error,
  required = false,
}: {
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  type?: string;
  error?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold">
        {label}
      </label>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${label}-error` : undefined}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none placeholder:text-slate-400 focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500"
      />
      {error && (
        <p id={`${label}-error`} role="alert" className="mt-2 text-sm text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
}

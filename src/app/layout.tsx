
import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import Sidebar from "./components/Sidebar";
import { ThemeProvider } from "./components/ThemeProvider";

export const metadata: Metadata = {
  title: "SpendWise AI | Personal Finance Manager",
  description: "Manage your money smarter with SpendWise AI.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Script id="theme-initializer" strategy="beforeInteractive">
          {`try {
  const settings = JSON.parse(localStorage.getItem("spendwise-settings") || "null");
  document.documentElement.classList.toggle("dark", settings?.theme === "Dark");
} catch {
  document.documentElement.classList.remove("dark");
}`}
        </Script>
        <ThemeProvider>
          <main className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
            <Sidebar />
            <div className="min-w-0 flex-1">
              {children}
            </div>
          </main>
        </ThemeProvider>
      </body>
    </html>
  );
}

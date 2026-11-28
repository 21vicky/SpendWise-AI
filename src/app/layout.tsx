
import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "./components/Sidebar";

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
    <html lang="en">
      <body>
        <main className="flex min-h-screen bg-slate-50">
          <Sidebar />
          <div className="min-w-0 flex-1">
            {children}
          </div>
        </main>
      </body>
    </html>
  );
}

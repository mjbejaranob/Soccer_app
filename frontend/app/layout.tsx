// frontend/app/layout.tsx
import "./globals.css";
import React from "react";
import MobileNav from "./components/MobileNav";

export const metadata = {
  title: "Soccer Assess",
  description: "Youth soccer assessment app — mobile-first, multi-club",
};

type Props = {
  children: React.ReactNode;
};

export default function RootLayout({ children }: Props) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 text-slate-900">
        <div className="flex flex-col min-h-screen">
          <header className="bg-white border-b">
            <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img src="/logo-placeholder.png" alt="Club logo" className="w-10 h-10 rounded" />
                <div>
                  <div className="text-lg font-semibold">Soccer Assess</div>
                  <div className="text-xs text-gray-500">Multi-club youth assessment</div>
                </div>
              </div>

              <nav className="hidden md:flex items-center gap-3">
                <a href="/dashboard" className="text-sm px-3 py-2 rounded hover:bg-gray-100">Dashboard</a>
                <a href="/players" className="text-sm px-3 py-2 rounded hover:bg-gray-100">Players</a>
                <a href="/assessments" className="text-sm px-3 py-2 rounded hover:bg-gray-100">Assessments</a>
                <a href="/csv-import" className="text-sm px-3 py-2 rounded hover:bg-gray-100">CSV Import</a>
              </nav>
            </div>
          </header>

          <main className="flex-1 page-with-mobile-nav">
            <div className="max-w-4xl mx-auto px-4 py-6">{children}</div>
          </main>

          <footer className="bg-white border-t">
            <div className="max-w-4xl mx-auto px-4 py-3 text-xs text-gray-500 flex items-center justify-between">
              <div>© {new Date().getFullYear()} Soccer Assess</div>
              <div>Mobile-first · Large touch targets · High contrast</div>
            </div>
          </footer>

          {/* Mobile navigation (fixed bottom) */}
          <MobileNav />
        </div>
      </body>
    </html>
  );
}
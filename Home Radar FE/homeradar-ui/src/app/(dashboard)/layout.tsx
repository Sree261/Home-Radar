"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Sidebar } from "@/components/layout/Sidebar";
import { useAuthStore } from "@/stores/authStore";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, _hasHydrated } = useAuthStore();
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    // Wait for store hydration before checking auth
    // Without this, isAuthenticated is false on first render due to skipHydration
    if (_hasHydrated && !isAuthenticated) {
      // Preserve current path for post-login redirect
      const currentPath = window.location.pathname;
      const redirectUrl = `/login?redirect=${encodeURIComponent(currentPath)}`;
      router.replace(redirectUrl);
    }
  }, [_hasHydrated, isAuthenticated, router]);

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[#101922] flex-col lg:flex-row">
      {/* Mobile Header */}
      <div className="lg:hidden h-16 bg-[#111a22] border-b border-[#233648] flex items-center px-4 flex-shrink-0">
        {/* Hamburger first, then logo */}
        <button
          onClick={() => setIsSidebarOpen(true)}
          className="text-white touch-target flex items-center justify-center rounded-lg hover:bg-[#1c2a36] transition-colors mr-3"
        >
          <span className="material-symbols-outlined">menu</span>
        </button>
        <Link href="/analyze" className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#137fec]/20 border border-[#137fec]/30 flex items-center justify-center flex-shrink-0">
            <span className="material-symbols-outlined text-[#137fec] text-lg">
              radar
            </span>
          </div>
          <h2 className="text-base font-bold text-white">Home Radar</h2>
        </Link>
      </div>

      {/* Sidebar */}
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        {children}
      </main>
    </div>
  );
}

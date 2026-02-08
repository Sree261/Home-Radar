"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuthStore } from "@/stores/authStore";

interface NavbarProps {
  showAuthButtons?: boolean;
}

export function Navbar({ showAuthButtons = true }: NavbarProps) {
  const { isAuthenticated, user, logout, _hasHydrated } = useAuthStore();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-[#233648] px-4 md:px-6 py-3 bg-[#111a22] z-40 relative shadow-md">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2">
        <div className="size-8 text-[#137fec] flex items-center justify-center">
          <span className="material-symbols-outlined text-3xl">radar</span>
        </div>
        <h2 className="text-white text-xl font-bold leading-tight tracking-[-0.015em] whitespace-nowrap">
          Home Radar
        </h2>
      </Link>

      {/* Navigation */}
      <div className="flex flex-1 justify-end gap-6">
        {_hasHydrated && isAuthenticated ? (
          <>
            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-6">
              <Link
                href="/analyze"
                className="text-slate-300 hover:text-[#137fec] text-sm font-medium transition-colors min-h-[44px] flex items-center"
              >
                Analyze
              </Link>
              <Link
                href="/history"
                className="text-slate-300 hover:text-[#137fec] text-sm font-medium transition-colors min-h-[44px] flex items-center"
              >
                History
              </Link>
            </div>

            {/* Mobile Menu Toggle */}
            <button
              className="lg:hidden text-white touch-target flex items-center justify-center rounded-lg hover:bg-[#1c2a36] transition-colors"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            >
              <span className="material-symbols-outlined">
                {isMobileMenuOpen ? "close" : "menu"}
              </span>
            </button>

            {/* User Menu (Desktop + Mobile Header) */}
            <div className="hidden md:flex items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-full bg-gradient-to-tr from-[#137fec] to-purple-500 flex items-center justify-center text-white font-bold">
                  {user?.name?.charAt(0).toUpperCase() || "U"}
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-white">
                    {user?.name || "User"}
                  </span>
                  <span className="text-xs text-[#92adc9]">{user?.email}</span>
                </div>
              </div>
              <button
                onClick={logout}
                className="text-[#92adc9] hover:text-white transition-colors touch-target flex items-center justify-center rounded-lg hover:bg-[#1c2a36]"
                aria-label="Logout"
              >
                <span className="material-symbols-outlined">logout</span>
              </button>
            </div>
          </>
        ) : (
          _hasHydrated &&
          showAuthButtons && (
            <div className="flex gap-3">
              <Link
                href="/login"
                className="flex items-center justify-center rounded-lg h-11 px-3 sm:px-4 bg-transparent border border-[#233648] hover:border-[#137fec] text-white text-sm font-medium transition-colors"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="flex items-center justify-center rounded-lg h-11 px-3 sm:px-4 bg-[#137fec] hover:bg-[#1171d4] text-white text-sm font-bold transition-colors shadow-lg shadow-blue-500/20"
              >
                Sign Up
              </Link>
            </div>
          )
        )}
      </div>

      {/* Mobile Menu Dropdown */}
      {isAuthenticated && (
        <div className={`
          absolute top-full left-0 w-full bg-[#111a22] border-b border-[#233648] shadow-xl flex flex-col p-4 lg:hidden z-50
          transition-all duration-200 origin-top
          ${isMobileMenuOpen
            ? "opacity-100 scale-y-100 pointer-events-auto"
            : "opacity-0 scale-y-95 pointer-events-none"}
        `}>
          <Link
            href="/analyze"
            className="min-h-[44px] flex items-center p-3 text-slate-300 hover:text-[#137fec] text-base font-medium transition-colors hover:bg-[#1c2a36] rounded-lg"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Analyze
          </Link>
          <Link
            href="/history"
            className="min-h-[44px] flex items-center p-3 text-slate-300 hover:text-[#137fec] text-base font-medium transition-colors hover:bg-[#1c2a36] rounded-lg"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            History
          </Link>
          <div className="mt-4 pt-4 border-t border-[#233648] md:hidden">
            <div className="flex items-center gap-3 mb-4 px-3">
              <div className="size-8 rounded-full bg-gradient-to-tr from-[#137fec] to-purple-500 flex items-center justify-center text-white font-bold">
                {user?.name?.charAt(0).toUpperCase() || "U"}
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-medium text-white">
                  {user?.name || "User"}
                </span>
                <span className="text-xs text-[#92adc9]">{user?.email}</span>
              </div>
            </div>
            <button
              onClick={() => {
                logout();
                setIsMobileMenuOpen(false);
              }}
              className="w-full text-left p-3 min-h-[44px] text-[#92adc9] hover:text-white transition-colors hover:bg-[#1c2a36] rounded-lg flex items-center gap-2"
            >
              <span className="material-symbols-outlined">logout</span>
              Sign Out
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

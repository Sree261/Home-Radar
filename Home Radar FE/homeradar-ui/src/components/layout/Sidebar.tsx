"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";

interface NavItem {
  href: string;
  icon: string;
  label: string;
}

// Simplified navigation - only Search and Saved Properties
const navItems: NavItem[] = [
  { href: "/analyze", icon: "search", label: "Search" },
  { href: "/history", icon: "bookmark", label: "Saved Properties" },
];

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ isOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, _hasHydrated, logout } = useAuthStore();

  const isActive = (href: string) => {
    return pathname.startsWith(href);
  };

  return (
    <>
      {/* Mobile Overlay */}
      <div
        className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] lg:hidden transition-opacity duration-300 ${isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
        onClick={onClose}
      />

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-[70] w-64 bg-[#111a22] border-r border-[#233648] flex flex-col transition-transform duration-300 lg:translate-x-0 lg:static lg:inset-auto ${isOpen ? "translate-x-0" : "-translate-x-full"
          }`}
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-4 lg:px-6 border-b border-[#233648]">
          <Link href="/analyze" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#137fec]/20 border border-[#137fec]/30 flex items-center justify-center flex-shrink-0">
              <span className="material-symbols-outlined text-[#137fec] text-xl">
                radar
              </span>
            </div>
            <div>
              <h2 className="text-base font-bold tracking-tight text-white">
                Home Radar
              </h2>
              <p className="text-[10px] text-[#92adc9]">User Dashboard</p>
            </div>
          </Link>

          {/* Close Button (Mobile Only) */}
          <button
            onClick={onClose}
            className="lg:hidden text-slate-400 hover:text-white touch-target flex items-center justify-center rounded-lg hover:bg-[#1c2a36] transition-colors"
            aria-label="Close menu"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 flex flex-col gap-1 p-3 overflow-y-auto">
          {navItems
            .filter(item => {
              // Hide the analyze link when already on the analyze page
              if (item.href === '/analyze' && pathname.startsWith('/analyze')) {
                return false;
              }
              return true;
            })
            .map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 min-h-[44px] px-3 py-3 rounded-lg transition-all group ${isActive(item.href)
                  ? "bg-[#137fec]/10 text-[#137fec] border border-[#137fec]/20"
                  : "text-[#92adc9] hover:bg-[#1c2a36] hover:text-white"
                  }`}
                onClick={onClose}
              >
                <span
                  className={`material-symbols-outlined text-2xl ${isActive(item.href)
                    ? ""
                    : "group-hover:scale-110 transition-transform"
                    }`}
                >
                  {item.icon}
                </span>
                <span className="font-medium text-sm">{item.label}</span>
              </Link>
            ))}
        </nav>

        {/* Footer - Settings & User */}
        <div className="p-3 border-t border-[#233648]">
          {/* Profile */}
          <Link
            href="/profile"
            className="flex items-center gap-3 min-h-[44px] px-3 py-3 rounded-lg text-[#92adc9] hover:bg-[#1c2a36] hover:text-white transition-colors group mb-3"
            onClick={onClose}
          >
            <span className="material-symbols-outlined text-xl">person</span>
            <span className="font-medium text-sm">Profile</span>
          </Link>

          {/* User Info */}
          <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-[#1c2a36]/50">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#137fec] to-purple-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
              {_hasHydrated
                ? user?.name?.charAt(0).toUpperCase() || "U"
                : "U"}
            </div>
            <div className="flex flex-col overflow-hidden flex-1">
              <span className="text-sm font-medium leading-tight text-white truncate">
                {_hasHydrated ? user?.name || "Alex Morgan" : "User"}
              </span>
              <span className="text-xs text-[#92adc9] truncate">
                {_hasHydrated
                  ? user?.email || "alex.m@example.com"
                  : "user@example.com"}
              </span>
            </div>
            <button
              onClick={() => {
                logout();
                router.push('/');
              }}
              className="flex touch-target items-center justify-center rounded-lg hover:bg-[#233648] text-[#92adc9] hover:text-white transition-colors"
              title="Logout"
            >
              <span className="material-symbols-outlined text-lg">logout</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

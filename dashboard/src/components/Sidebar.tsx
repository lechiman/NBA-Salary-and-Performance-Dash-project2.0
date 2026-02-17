"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Building2,
  ArrowLeftRight,
  TrendingUp,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";

const navItems = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/players", label: "Elite Performers", icon: Users },
  { href: "/value", label: "Value Analysis", icon: TrendingUp },
  { href: "/teams", label: "Team Analysis", icon: Building2 },
  { href: "/comparison", label: "Player Comparison", icon: ArrowLeftRight },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed top-4 left-4 z-50 rounded-lg bg-card-bg p-2 lg:hidden border border-card-border"
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-40 h-screen w-64 border-r border-card-border bg-card-bg transition-transform lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center gap-3 border-b border-card-border px-6">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-white font-bold text-sm">
            NBA
          </div>
          <div>
            <h1 className="text-sm font-semibold text-white">NBA Analytics</h1>
            <p className="text-xs text-muted">Salary & Performance</p>
          </div>
        </div>

        <nav className="mt-6 space-y-1 px-3">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? "bg-accent/10 text-accent"
                    : "text-muted hover:bg-white/5 hover:text-white"
                }`}
              >
                <item.icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 border-t border-card-border p-4">
          <div className="rounded-lg bg-accent/5 p-3">
            <p className="text-xs font-medium text-accent">Data Coverage</p>
            <p className="mt-1 text-xs text-muted">
              Seasons 2022-23 to 2024-25
            </p>
            <p className="text-xs text-muted">500+ Players Tracked</p>
          </div>
        </div>
      </aside>
    </>
  );
}

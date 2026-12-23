"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Coffee,
  FolderKanban,
  LayoutGrid,
  Package,
  Receipt,
  Settings,
  ShoppingBag,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  roles?: Array<"admin" | "manager" | "cashier">;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutGrid, roles: ["admin", "manager"] },
  { label: "Users", href: "/users", icon: Users, roles: ["admin"] },
  { label: "Products", href: "/products", icon: Coffee, roles: ["admin", "manager"] },
  { label: "Categories", href: "/categories", icon: FolderKanban, roles: ["admin", "manager"] },
  { label: "Inventory", href: "/inventory", icon: Package, roles: ["admin", "manager"] },
  { label: "POS Checkout", href: "/pos", icon: ShoppingBag },
  { label: "Sales History", href: "/sales", icon: Receipt },
  { label: "Reports", href: "/reports", icon: BarChart3, roles: ["admin", "manager"] },
  { label: "Settings", href: "/settings", icon: Settings, roles: ["admin"] },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { user } = useAuth();

  const visibleItems = NAV_ITEMS.filter(
    (item) => !item.roles || (user && item.roles.includes(user.role))
  );

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-60 flex-col bg-[#3D261C] text-[#E6DDD2] transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex items-start justify-between px-6 pt-7 pb-6">
          <div>
            <p className="text-lg font-bold tracking-wide text-white">MORNING</p>
            <p className="text-[10px] tracking-[0.18em] text-[#B8A598]">
              RITUAL / COFFEE CO.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#CBB8AA] hover:bg-white/10 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-3">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-[#9C8577]">
            Workspace
          </p>
          <nav className="space-y-1">
            {visibleItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[#573A2C] text-white"
                      : "text-[#D9CCC0] hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer */}
        <div className="border-t border-white/10 px-6 py-4 text-xs text-[#B8A598]">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span>All systems operational</span>
          </div>
          <p className="mt-1 text-[11px] text-[#8F796B]">Morning Ritual · v2.4</p>
        </div>
      </aside>
    </>
  );
}
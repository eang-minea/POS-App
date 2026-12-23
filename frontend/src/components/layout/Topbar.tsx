"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, ChevronDown, LogOut, Menu, Search, User as UserIcon } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { resolveStorageUrl } from "@/lib/format";

const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Admin Dashboard",
  "/profile": "Profile & Account",
  "/pos": "POS Checkout",
  "/sales": "Sales History",
  "/products": "Products",
  "/users": "Users",
};

export function Topbar({ onOpenMenu }: { onOpenMenu: () => void }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const title =
    Object.entries(PAGE_TITLES).find(([route]) =>
      pathname.startsWith(route)
    )?.[1] ?? "Workspace";

  const roleLabel =
    user?.role === "admin"
      ? "Administrator"
      : user?.role === "manager"
      ? "Manager"
      : "Cashier";

  const avatarUrl = resolveStorageUrl(user?.avatar ?? null);
  const initials = `${user?.first_name?.[0] ?? ""}${user?.last_name?.[0] ?? ""}`.toUpperCase();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#EFE7DC] bg-[#FAF6F0]/90 px-4 backdrop-blur-sm sm:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          className="rounded-lg p-2 text-[#2B1D16] hover:bg-[#EFE7DC] lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-semibold text-[#2B1D16]">{title}</h1>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        {/* Search placeholder */}
        <div className="hidden md:flex items-center gap-2 rounded-xl border border-[#E6DDD2] bg-white px-3.5 py-1.5 text-sm text-[#9C8577]">
          <Search className="h-4 w-4" />
          <input
            type="text"
            placeholder="Search anything..."
            className="w-44 bg-transparent text-sm text-[#2B1D16] placeholder:text-[#9C8577] focus:outline-none"
          />
          <kbd className="rounded bg-[#F6F0E6] px-1.5 py-0.5 text-[11px] font-medium text-[#7A6356]">
            ⌘ K
          </kbd>
        </div>

        <button
          type="button"
          className="rounded-xl p-2 text-[#7A6356] hover:bg-[#EFE7DC] hover:text-[#2B1D16]"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
        </button>

        {/* User dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex items-center gap-2.5 rounded-xl px-2 py-1 hover:bg-[#EFE7DC]"
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={user?.first_name ?? "User"}
                className="h-9 w-9 rounded-full object-cover border border-[#E6DDD2]"
              />
            ) : (
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#3D261C] text-xs font-semibold text-white">
                {initials || "MR"}
              </div>
            )}
            <div className="hidden sm:block text-left">
              <p className="text-sm font-semibold leading-tight text-[#2B1D16]">
                {user?.first_name} {user?.last_name}
              </p>
              <p className="text-xs text-[#7A6356]">{roleLabel}</p>
            </div>
            <ChevronDown className="h-4 w-4 text-[#7A6356]" />
          </button>

          {menuOpen && (
            <div
              className="absolute right-0 mt-2 w-48 rounded-xl border border-[#EFE7DC] bg-white py-1.5 shadow-lg"
              onMouseLeave={() => setMenuOpen(false)}
            >
              <Link
                href="/profile"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 px-4 py-2 text-sm text-[#2B1D16] hover:bg-[#F6F0E6]"
              >
                <UserIcon className="h-4 w-4 text-[#7A6356]" />
                Profile & Account
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  void logout();
                }}
                className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-rose-700 hover:bg-rose-50"
              >
                <LogOut className="h-4 w-4" />
                Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
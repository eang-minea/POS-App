"use client";

import { useAuth } from "@/context/AuthContext";

export default function DashboardPage() {
  const { user, logout } = useAuth();

  return (
    <div className="mx-auto max-w-2xl rounded-2xl bg-white p-8 shadow-sm border border-[#EFE7DC]">
      <h1 className="text-2xl font-bold text-[#2B1D16]">
        Welcome, {user?.first_name} {user?.last_name}
      </h1>
      <p className="mt-1 text-sm text-[#7A6356]">
        Role: <span className="font-medium text-[#2B1D16]">{user?.role}</span> ·
        Status: <span className="font-medium text-emerald-700">{user?.status}</span>
      </p>

      <button
        type="button"
        onClick={() => void logout()}
        className="mt-6 rounded-xl bg-[#4A3022] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#3A2419]"
      >
        Log out
      </button>
    </div>
  );
}
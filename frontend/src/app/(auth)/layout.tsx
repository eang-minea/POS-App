"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function AuthLayout({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const isRegister = pathname === "/register";

  useEffect(() => {
    if (!isLoading && user) {
      router.replace("/dashboard");
    }
  }, [isLoading, user, router]);

  if (isLoading || user) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-[#7A6356]">
        Checking session...
      </div>
    );
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-[40%_60%] bg-[#F6F0E6]">
      {/* Left Espresso Brand Panel */}
      <aside className="hidden lg:flex flex-col justify-between bg-[#462D21] text-white p-10 rounded-r-3xl shadow-2xl">
        <div>
          <p className="text-xl font-bold tracking-wider">MORNING</p>
          <p className="text-[11px] tracking-[0.22em] text-[#D7C6B8]">
            RITUAL / COFFEE CO.
          </p>
        </div>

        <div className="max-w-sm space-y-6">
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#D7C6B8]">
            YOUR DAILY WORKSPACE
          </p>
          <h1 className="text-4xl font-bold leading-tight">
            {isRegister ? (
              <>
                A fresh start.
                <br />A better daily ritual.
              </>
            ) : (
              <>
                Good coffee.
                <br />
                Great days ahead.
              </>
            )}
          </h1>
          <p className="text-sm leading-relaxed text-[#E3D5C8]">
            {isRegister
              ? "Bring your day together with a workspace made for the way your coffee shop runs."
              : "From the first order to the final close, keep your coffee shop running smoothly."}
          </p>

          <ol className="space-y-3 pt-2 text-sm text-[#EFE6DD]">
            <li className="flex gap-4">
              <span className="text-xs text-[#C7B2A2]">01</span>
              <span>A smoother checkout</span>
            </li>
            <li className="flex gap-4">
              <span className="text-xs text-[#C7B2A2]">02</span>
              <span>Inventory, kept in order</span>
            </li>
            <li className="flex gap-4">
              <span className="text-xs text-[#C7B2A2]">03</span>
              <span>A clear view of every sale</span>
            </li>
          </ol>
        </div>

        <p className="text-xs text-[#C7B2A2]">Morning Ritual · Point of sale</p>
      </aside>

      {/* Right Cream Canvas */}
      <main className="flex flex-col justify-between p-6 sm:p-10">
        <div className="flex justify-end text-xs text-[#7A6356]">
          {isRegister ? (
            <p>
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-[#2B1D16] hover:underline"
              >
                Log in
              </Link>
            </p>
          ) : (
            <p>
              New to Morning Ritual?{" "}
              <Link
                href="/register"
                className="font-semibold text-[#2B1D16] hover:underline"
              >
                Create an account
              </Link>
            </p>
          )}
        </div>

        <div className="mx-auto w-full max-w-md rounded-3xl bg-white p-8 sm:p-10 shadow-sm border border-[#EFE7DC]">
          {children}
        </div>

        <p className="text-center text-xs text-[#7A6356]">
          Need a hand?{" "}
          <span className="font-medium text-[#2B1D16]">
            help@morningritual.co
          </span>
        </p>
      </main>
    </div>
  );
}
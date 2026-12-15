"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { useAuth } from "@/context/AuthContext";
import { ApiError, apiFetch } from "@/lib/api";
import type { ApiResponse, AuthPayload } from "@/types/auth";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await apiFetch<ApiResponse<AuthPayload>>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password, remember }),
      });

      login(res.data.token, res.data.user);
      router.replace("/dashboard");
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Unable to log in right now."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-[#2B1D16]">Welcome back</h2>
      <p className="mt-1 text-xs text-[#7A6356]">
        Log in to your Morning Ritual workspace.
      </p>

      {error && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="email"
            className="block text-xs font-medium text-[#4B362C] mb-1.5"
          >
            Work email
          </label>
          <input
            id="email"
            type="email"
            required
            placeholder="you@morningritual.co"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-[#E6DDD1] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#2B1D16] placeholder:text-[#9A8577] focus:border-[#4A3022] focus:outline-none"
          />
        </div>

        <PasswordInput
          id="password"
          label="Password"
          required
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <div className="flex items-center justify-between text-xs">
          <label className="flex items-center gap-2 text-[#7A6356]">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="rounded border-[#D4C7B8]"
            />
            Remember me
          </label>
          <Link
            href="/forgot-password"
            className="font-semibold text-[#2B1D16] hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-[#4A3022] py-2.5 text-sm font-medium text-white hover:bg-[#3A2419] disabled:opacity-60 transition"
        >
          {submitting ? "Logging in..." : "Log in"}
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-[#7A6356]">
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="font-semibold text-[#2B1D16] hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
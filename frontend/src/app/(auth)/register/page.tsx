"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { useAuth } from "@/context/AuthContext";
import { ApiError, apiFetch } from "@/lib/api";
import type { ApiResponse, AuthPayload } from "@/types/auth";

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (password !== passwordConfirmation) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<ApiResponse<AuthPayload>>("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          full_name: fullName,
          email,
          password,
          password_confirmation: passwordConfirmation,
        }),
      });
      
      console.log("Register response:", res);

      login(res.data.token, res.data.user);
      router.replace("/dashboard");
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Unable to create account."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-[#2B1D16]">Create your account</h2>
      <p className="mt-1 text-xs text-[#7A6356]">
        Start your daily ritual with Morning Ritual.
      </p>

      {error && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="full_name"
            className="block text-xs font-medium text-[#4B362C] mb-1.5"
          >
            Full name
          </label>
          <input
            id="full_name"
            type="text"
            required
            placeholder="Enter your full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-xl border border-[#E6DDD1] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#2B1D16] placeholder:text-[#9A8577] focus:border-[#4A3022] focus:outline-none"
          />
        </div>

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

        <div>
          <PasswordInput
            id="password"
            label="Password"
            required
            placeholder="Create a password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <p className="mt-1.5 text-[11px] text-[#7A6356]">
            Use at least 8 characters, including a number and symbol.
          </p>
        </div>

        <PasswordInput
          id="password_confirmation"
          label="Confirm password"
          required
          placeholder="Re-enter your password"
          value={passwordConfirmation}
          onChange={(e) => setPasswordConfirmation(e.target.value)}
        />

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-[#4A3022] py-2.5 text-sm font-medium text-white hover:bg-[#3A2419] disabled:opacity-60 transition"
        >
          {submitting ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-[#7A6356]">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#2B1D16] hover:underline"
        >
          Log in
        </Link>
      </p>
    </div>
  );
}
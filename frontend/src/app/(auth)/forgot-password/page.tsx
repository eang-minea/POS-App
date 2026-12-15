"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AuthModal } from "@/components/auth/AuthModal";
import { ApiError, apiFetch } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await apiFetch("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setModalOpen(true);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to send reset link."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <p className="text-xs font-semibold text-[#7A6356]">
        01 Request a reset link
      </p>
      <h2 className="mt-2 text-2xl font-bold text-[#2B1D16]">
        Forgot your password?
      </h2>
      <p className="mt-1 text-xs leading-relaxed text-[#7A6356]">
        No worries. We&apos;ll send you instructions to get back to your daily
        ritual.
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

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-[#4A3022] py-2.5 text-sm font-medium text-white hover:bg-[#3A2419] disabled:opacity-60 transition"
        >
          {submitting ? "Sending..." : "Send reset link"}
        </button>
      </form>

      <div className="mt-5 text-center">
        <Link
          href="/login"
          className="text-xs font-semibold text-[#2B1D16] hover:underline"
        >
          ← Back to login
        </Link>
      </div>

      <AuthModal
        open={modalOpen}
        title="Check your inbox"
        description={`A reset link has been sent to ${email}.\nIt will expire in 30 minutes.`}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
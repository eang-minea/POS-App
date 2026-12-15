"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthModal } from "@/components/auth/AuthModal";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { ApiError, apiFetch } from "@/lib/api";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const emailParam = searchParams.get("email") ?? "";

  const [email, setEmail] = useState(emailParam);
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const hasMinLength = password.length >= 8;
  const hasNumberAndSymbol = /\d/.test(password) && /[^A-Za-z0-9]/.test(password);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!token) {
      setError("Reset token is missing. Please open the link from your email.");
      return;
    }

    if (password !== passwordConfirmation) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({
          token,
          email,
          password,
          password_confirmation: passwordConfirmation,
        }),
      });
      setModalOpen(true);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to reset password."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <p className="text-xs font-semibold text-[#7A6356]">
        02 Choose a new password
      </p>
      <h2 className="mt-2 text-2xl font-bold text-[#2B1D16]">
        Reset your password
      </h2>
      <p className="mt-1 text-xs text-[#7A6356]">
        Use the secure link sent to your inbox.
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
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-[#E6DDD1] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#2B1D16] focus:border-[#4A3022] focus:outline-none"
          />
        </div>

        <PasswordInput
          id="password"
          label="New password"
          required
          placeholder="Enter a new password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <PasswordInput
          id="password_confirmation"
          label="Confirm new password"
          required
          placeholder="Re-enter your new password"
          value={passwordConfirmation}
          onChange={(e) => setPasswordConfirmation(e.target.value)}
        />

        <div className="flex flex-wrap gap-4 text-[11px]">
          <span className={hasMinLength ? "text-emerald-700" : "text-[#7A6356]"}>
            ✓ At least 8 characters
          </span>
          <span
            className={
              hasNumberAndSymbol ? "text-emerald-700" : "text-[#7A6356]"
            }
          >
            ✓ Number &amp; symbol
          </span>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-[#4A3022] py-2.5 text-sm font-medium text-white hover:bg-[#3A2419] disabled:opacity-60 transition"
        >
          {submitting ? "Updating..." : "Reset password"}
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
        title="Password updated"
        description={
          "Your password has been changed successfully.\nYou can now securely access your workspace."
        }
        onClose={() => {
          setModalOpen(false);
          router.replace("/login");
        }}
      />
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <p className="text-xs text-[#7A6356]">Loading reset form...</p>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
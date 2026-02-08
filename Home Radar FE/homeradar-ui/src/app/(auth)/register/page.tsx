"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterContent />
    </Suspense>
  );
}

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { register, isLoading, error, clearError } = useAuthStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [validationError, setValidationError] = useState("");

  // Preserve redirect param for login link
  const redirectParam = searchParams.get('redirect');
  const loginHref = redirectParam
    ? `/login?redirect=${encodeURIComponent(redirectParam)}`
    : '/login';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError("");

    if (password !== confirmPassword) {
      setValidationError("Passwords do not match");
      return;
    }

    if (password.length < 8) {
      setValidationError("Password must be at least 8 characters");
      return;
    }

    try {
      await register(email, password, name);

      // Get and validate redirect parameter
      const rawRedirect = searchParams.get('redirect');
      // Only accept internal paths (starting with /) to prevent open redirects
      const redirect = rawRedirect && rawRedirect.startsWith('/') && rawRedirect.length < 200
        ? rawRedirect
        : '/analyze';

      router.push(redirect);
    } catch {
      // Error is handled by the store
    }
  };

  const displayError = validationError || error;

  return (
    <div className="min-h-[100dvh] flex items-center justify-center bg-[#101922] px-4 py-8">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <span className="material-symbols-outlined text-[#137fec] text-4xl">
            radar
          </span>
          <h1 className="text-2xl font-bold text-white">Home Radar</h1>
        </div>

        {/* Card */}
        <div className="bg-[#1c2a36] rounded-xl border border-[#233648] p-6 sm:p-8">
          <h2 className="text-2xl font-bold text-white text-center mb-2">
            Create your account
          </h2>
          <p className="text-[#92adc9] text-center mb-8">
            Start finding your perfect home today
          </p>

          {/* Error Message */}
          {displayError && (
            <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-2">
              <span className="material-symbols-outlined text-lg">error</span>
              {displayError}
              <button
                onClick={() => {
                  clearError();
                  setValidationError("");
                }}
                className="ml-auto hover:text-red-300 min-w-[44px] min-h-[44px] flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Name */}
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-[#92adc9] mb-2"
              >
                Full Name
              </label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                autoComplete="name"
                className="w-full h-12 px-4 rounded-lg bg-[#101922] border border-[#233648] text-white placeholder:text-[#5f748a] focus:border-[#137fec] focus:ring-1 focus:ring-[#137fec] transition-colors"
                placeholder="John Doe"
              />
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-[#92adc9] mb-2"
              >
                Email
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="w-full h-12 px-4 rounded-lg bg-[#101922] border border-[#233648] text-white placeholder:text-[#5f748a] focus:border-[#137fec] focus:ring-1 focus:ring-[#137fec] transition-colors"
                placeholder="you@example.com"
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-[#92adc9] mb-2"
              >
                Password
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
                className="w-full h-12 px-4 rounded-lg bg-[#101922] border border-[#233648] text-white placeholder:text-[#5f748a] focus:border-[#137fec] focus:ring-1 focus:ring-[#137fec] transition-colors"
                placeholder="••••••••"
              />
            </div>

            {/* Confirm Password */}
            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-sm font-medium text-[#92adc9] mb-2"
              >
                Confirm Password
              </label>
              <input
                type="password"
                id="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                autoComplete="new-password"
                className="w-full h-12 px-4 rounded-lg bg-[#101922] border border-[#233648] text-white placeholder:text-[#5f748a] focus:border-[#137fec] focus:ring-1 focus:ring-[#137fec] transition-colors"
                placeholder="••••••••"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 min-h-[44px] rounded-lg bg-[#137fec] hover:bg-[#1171d4] text-white font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <span className="material-symbols-outlined animate-spin text-lg">
                    progress_activity
                  </span>
                  Creating account...
                </>
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="my-6 flex items-center gap-4">
            <div className="flex-1 h-px bg-[#233648]"></div>
            <span className="text-[#5f748a] text-sm">or</span>
            <div className="flex-1 h-px bg-[#233648]"></div>
          </div>

          {/* Login Link */}
          <p className="text-center text-[#92adc9]">
            Already have an account?{" "}
            <Link
              href={loginHref}
              className="text-[#137fec] hover:underline font-medium min-h-[44px] inline-flex items-center"
            >
              Sign in
            </Link>
          </p>
        </div>

        {/* Back to home */}
        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-[#92adc9] hover:text-white transition-colors text-sm inline-flex items-center gap-1 min-h-[44px] py-2 px-4"
          >
            <span className="material-symbols-outlined text-sm">
              arrow_back
            </span>
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}

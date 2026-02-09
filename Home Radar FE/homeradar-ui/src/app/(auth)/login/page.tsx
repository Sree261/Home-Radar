"use client";

import { useState, useEffect, useRef, useCallback, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";

export default function LoginPage() {
  return (
    <Suspense>
      <LoginContent />
    </Suspense>
  );
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, googleLogin, isLoading, error, clearError } = useAuthStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [googleButtonReady, setGoogleButtonReady] = useState(false);
  const googleBtnRef = useRef<HTMLDivElement>(null);

  // Preserve redirect param for register link
  const redirectParam = searchParams.get('redirect');
  const registerHref = redirectParam
    ? `/register?redirect=${encodeURIComponent(redirectParam)}`
    : '/register';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(email, password);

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

  const handleGoogleResponse = useCallback(async (response: { credential: string }) => {
    try {
      await googleLogin(response.credential);

      // Get and validate redirect parameter
      const rawRedirect = searchParams.get('redirect');
      const redirect = rawRedirect && rawRedirect.startsWith('/') && rawRedirect.length < 200
        ? rawRedirect
        : '/analyze';

      router.push(redirect);
    } catch {
      // Error is handled by the store
    }
  }, [googleLogin, searchParams, router]);

  // Initialize Google Sign-In
  useEffect(() => {
    const initializeGoogleSignIn = () => {
      if (typeof window !== 'undefined' && window.google && googleBtnRef.current) {
        const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
        if (!clientId) {
          console.warn('NEXT_PUBLIC_GOOGLE_CLIENT_ID not configured');
          return;
        }

        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: handleGoogleResponse,
        });

        window.google.accounts.id.renderButton(googleBtnRef.current, {
          theme: 'filled_black',
          size: 'large',
          width: '400',
          text: 'signin_with',
        });
        setGoogleButtonReady(true);
      }
    };

    // Wait for Google script to load
    if (window.google) {
      initializeGoogleSignIn();
    } else {
      const checkGoogle = setInterval(() => {
        if (window.google) {
          clearInterval(checkGoogle);
          initializeGoogleSignIn();
        }
      }, 100);

      return () => clearInterval(checkGoogle);
    }
  }, [handleGoogleResponse]);

  return (
    <div className="min-h-[100dvh] flex flex-col lg:flex-row bg-[#101922]">
      {/* Left Panel - Building Image */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        {/* Background Image */}
        <Image
          src="/images/building.png"
          alt="Modern apartment building"
          fill
          className="object-cover"
          sizes="50vw"
          priority
        />
        {/* Dark Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#101922]/90 via-[#101922]/70 to-[#101922]/50" />

        {/* Branding Content */}
        <div className="absolute inset-0 flex flex-col justify-end p-12">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-[#137fec]/20 border border-[#137fec]/30 flex items-center justify-center">
              <span className="material-symbols-outlined text-[#137fec] text-2xl">
                radar
              </span>
            </div>
            <span className="text-white text-xl font-bold">Home Radar</span>
          </div>

          {/* Tagline */}
          <blockquote className="text-white/90 text-xl leading-relaxed max-w-md">
            &ldquo;Find your perfect fit. Analyze neighborhoods with precision data before you make the move.&rdquo;
          </blockquote>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-4 py-8 lg:px-6 lg:py-12 relative">
        {/* Decorative Radar Icon */}
        <div className="absolute top-8 right-8 opacity-10 hidden sm:block">
          <span className="material-symbols-outlined text-[#137fec] text-[120px]">
            radar
          </span>
        </div>

        <div className="w-full max-w-md">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">Welcome back</h1>
            <p className="text-[#92adc9]">
              Please enter your details to sign in.
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-2">
              <span className="material-symbols-outlined text-lg">error</span>
              {error}
              <button
                onClick={clearError}
                className="ml-auto hover:text-red-300 min-w-[44px] min-h-[44px] flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-white mb-2"
              >
                Email address
              </label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#5f748a]">
                  <span className="material-symbols-outlined text-xl">mail</span>
                </div>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  className="w-full h-12 pl-12 pr-4 rounded-lg bg-[#1c2a36] border border-[#233648] text-white placeholder:text-[#5f748a] focus:border-[#137fec] focus:ring-1 focus:ring-[#137fec] transition-colors"
                  placeholder="name@company.com"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-white mb-2"
              >
                Password
              </label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#5f748a]">
                  <span className="material-symbols-outlined text-xl">lock</span>
                </div>
                <input
                  type="password"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  className="w-full h-12 pl-12 pr-4 rounded-lg bg-[#1c2a36] border border-[#233648] text-white placeholder:text-[#5f748a] focus:border-[#137fec] focus:ring-1 focus:ring-[#137fec] transition-colors"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-0">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-[#233648] bg-[#1c2a36] text-[#137fec] focus:ring-[#137fec] focus:ring-offset-0 cursor-pointer"
                />
                <span className="text-sm text-[#92adc9]">Remember me</span>
              </label>
              <Link
                href="/forgot-password"
                className="text-sm text-[#137fec] hover:underline min-h-[44px] inline-flex items-center"
              >
                Forgot password?
              </Link>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 min-h-[44px] rounded-lg bg-[#137fec] hover:bg-[#1171d4] text-white font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-[#137fec]/20"
            >
              {isLoading ? (
                <>
                  <span className="material-symbols-outlined animate-spin text-lg">
                    progress_activity
                  </span>
                  Signing in...
                </>
              ) : (
                "Sign in"
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="my-6 flex items-center gap-4">
            <div className="flex-1 h-px bg-[#233648]"></div>
            <span className="text-[#5f748a] text-sm">Or</span>
            <div className="flex-1 h-px bg-[#233648]"></div>
          </div>

          {/* Google Sign-In Button */}
          <div className="w-full flex justify-center">
            <div className="w-full max-w-[400px]">
              {/* GIS renders into this div — React must not manage its children */}
              <div ref={googleBtnRef} className={googleButtonReady ? '' : 'hidden'} />
              {/* Fallback button shown while GIS loads */}
              {!googleButtonReady && (
                <button
                  type="button"
                  disabled
                  className="w-full flex items-center justify-center gap-2 h-12 min-h-[44px] rounded-lg bg-[#1c2a36] border border-[#233648] text-white font-medium opacity-50 cursor-not-allowed"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="currentColor"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  Sign in with Google
                </button>
              )}
            </div>
          </div>

          {/* Register Link */}
          <p className="mt-8 text-center text-[#92adc9]">
            Don&apos;t have an account?{" "}
            <Link
              href={registerHref}
              className="text-[#137fec] hover:underline font-medium min-h-[44px] inline-flex items-center"
            >
              Sign up for free
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

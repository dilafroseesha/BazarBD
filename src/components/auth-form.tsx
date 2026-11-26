"use client";

import Link from "next/link";
import { useActionState } from "react";
import { AlertCircle, Loader2, LockKeyhole, Mail, User } from "lucide-react";
import { loginAction, signupAction, type AuthState } from "@/lib/auth/actions";

export function AuthForm({ mode, next }: { mode: "login" | "signup"; next?: string }) {
  const action = mode === "login" ? loginAction : signupAction;
  const [state, formAction, pending] = useActionState<AuthState, FormData>(action, {});

  return (
    <div className="card w-full max-w-md p-6">
      <h1 className="text-xl font-bold">
        {mode === "login" ? "Welcome back" : "Create your account"}
      </h1>
      <p className="mt-1 text-sm text-gray-500">
        {mode === "login"
          ? "Log in to track orders, save addresses and check out faster."
          : "Join BazarBD to shop, track deliveries and manage your orders."}
      </p>

      <form action={formAction} className="mt-5 space-y-3">
        {next ? <input type="hidden" name="next" value={next} /> : null}

        {mode === "signup" ? (
          <div>
            <label className="label" htmlFor="name">Full name</label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input id="name" name="name" className="input pl-9" required minLength={2} placeholder="Rahim Ahmed" />
            </div>
          </div>
        ) : null}

        <div>
          <label className="label" htmlFor="email">Email</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              id="email"
              name="email"
              type="email"
              className="input pl-9"
              required
              autoComplete="email"
              placeholder="you@example.com"
            />
          </div>
        </div>

        <div>
          <label className="label" htmlFor="password">Password</label>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              id="password"
              name="password"
              type="password"
              className="input pl-9"
              required
              minLength={6}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              placeholder="At least 6 characters"
            />
          </div>
        </div>

        {mode === "signup" ? (
          <div>
            <label className="label" htmlFor="confirm">Confirm password</label>
            <input
              id="confirm"
              name="confirm"
              type="password"
              className="input"
              required
              minLength={6}
              autoComplete="new-password"
              placeholder="Repeat your password"
            />
          </div>
        ) : null}

        {state.error ? (
          <p className="flex items-start gap-1.5 rounded-md bg-rose-50 px-3 py-2 text-xs text-rose-700">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {state.error}
          </p>
        ) : null}

        <button type="submit" disabled={pending} className="btn-primary w-full">
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {mode === "login" ? "Log in" : "Create account"}
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-gray-500">
        {mode === "login" ? (
          <>
            New to BazarBD?{" "}
            <Link href={next ? `/signup?next=${encodeURIComponent(next)}` : "/signup"} className="font-semibold text-brand hover:underline">
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"} className="font-semibold text-brand hover:underline">
              Log in
            </Link>
          </>
        )}
      </p>

      {mode === "login" ? (
        <div className="mt-5 rounded-lg border border-dashed border-gray-200 bg-gray-50 p-3 text-[11px] leading-5 text-gray-600">
          <p className="font-semibold text-gray-700">Demo accounts</p>
          <p>Customer — shopper@bazar.bd / shopper123</p>
          <p>Admin — admin@bazar.bd / admin123</p>
        </div>
      ) : null}
    </div>
  );
}

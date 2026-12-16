"use client";

import React, { useActionState, useState } from "react";
import Link from "next/link";
import { loginAction, type AuthActionState } from "@/lib/auth/actions";
import { GoogleOAuthButton } from "@/components/auth/GoogleOAuthButton";

interface LoginFormProps {
  nextPath: string;
  callbackError?: string | null;
}

const initialState: AuthActionState = {};

export function LoginForm({ nextPath, callbackError }: LoginFormProps) {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    initialState
  );
  const [showPassword, setShowPassword] = useState(false);

  const callbackErrorText =
    callbackError === "auth_callback_failed"
      ? "Authentication link expired or could not be verified. Sign in again."
      : callbackError === "missing_code"
      ? "Missing authentication code. Try signing in again."
      : null;

  const alertMessage = state.error || callbackErrorText;

  return (
    <div>
      <h1 className="text-[24px] font-semibold leading-[30px] tracking-[-0.025em] text-[#09090B]">
        Sign in to Metrica
      </h1>
      <p className="mt-2 text-sm leading-5 text-[#52525B]">
        Access your fund portfolio, verified billing ledger, and cap table
        workspace.
      </p>

      <div className="mt-6">
        <GoogleOAuthButton nextPath={nextPath} />
      </div>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-[#E4E4E7]" />
        <span className="text-xs text-[#71717A]">or continue with email</span>
        <div className="h-px flex-1 bg-[#E4E4E7]" />
      </div>

      <form action={formAction} className="space-y-4" noValidate>
        <input type="hidden" name="next" value={nextPath} />

        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-xs font-medium text-[#09090B]"
          >
            Work email
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="name@fund.vc"
            aria-invalid={Boolean(state.fieldErrors?.email)}
            className="h-9 w-full rounded-md border border-[#E4E4E7] bg-white px-3 text-sm text-[#09090B] placeholder:text-[#A1A1AA] transition-colors focus:border-[#09090B] focus:outline-none focus:ring-1 focus:ring-[#09090B]"
          />
          {state.fieldErrors?.email?.[0] && (
            <p className="mt-1 text-xs text-[#E11D48]">
              {state.fieldErrors.email[0]}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-1.5 block text-xs font-medium text-[#09090B]"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              placeholder="Enter your password"
              aria-invalid={Boolean(state.fieldErrors?.password)}
              className="h-9 w-full rounded-md border border-[#E4E4E7] bg-white pl-3 pr-14 text-sm text-[#09090B] placeholder:text-[#A1A1AA] transition-colors focus:border-[#09090B] focus:outline-none focus:ring-1 focus:ring-[#09090B]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded px-1 py-0.5 text-xs font-medium text-[#71717A] transition-colors hover:text-[#09090B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          {state.fieldErrors?.password?.[0] && (
            <p className="mt-1 text-xs text-[#E11D48]">
              {state.fieldErrors.password[0]}
            </p>
          )}
        </div>

        {alertMessage && (
          <div
            role="alert"
            className="rounded-md border border-[#FECDD3] bg-[#FFF1F2] px-3 py-2.5 text-xs text-[#9F1239]"
          >
            {alertMessage}
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="h-10 w-full cursor-pointer rounded-md bg-[#09090B] px-4 text-sm font-medium text-white transition-colors hover:bg-[#27272A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-[#52525B]">
        New to Metrica?{" "}
        <Link
          href="/signup"
          className="font-medium text-[#09090B] underline underline-offset-4 transition-colors hover:text-[#059669] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}

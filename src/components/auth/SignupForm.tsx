"use client";

import React, { useActionState, useState } from "react";
import Link from "next/link";
import {
  signupAction,
  resendVerificationAction,
  type AuthActionState,
} from "@/lib/auth/actions";
import { checkPasswordRules } from "@/lib/auth/security";
import { GoogleOAuthButton } from "@/components/auth/GoogleOAuthButton";

const initialState: AuthActionState = {};

export function SignupForm() {
  const [state, formAction, isPending] = useActionState(
    signupAction,
    initialState
  );
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [resendMsg, setResendMsg] = useState<string | null>(null);
  const [isResending, setIsResending] = useState(false);

  const rules = checkPasswordRules(password);

  if (state.requiresEmailConfirmation && state.email) {
    const handleResend = async () => {
      setIsResending(true);
      setResendMsg(null);
      const res = await resendVerificationAction(state.email!);
      setResendMsg(res.message);
      setIsResending(false);
    };

    return (
      <div>
        <div className="flex h-10 w-10 items-center justify-center rounded-md border border-[#A7F3D0] bg-[#ECFDF5] text-[#059669]">
          <svg
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
            />
          </svg>
        </div>

        <h1 className="mt-5 text-[24px] font-semibold leading-[30px] tracking-[-0.025em] text-[#09090B]">
          Verify your work email
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#52525B]">
          We sent a verification link to{" "}
          <span className="font-medium text-[#09090B]">{state.email}</span>.
          Open the link to verify your identity and continue to workspace setup.
        </p>

        <div className="mt-5 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-4 text-xs leading-5 text-[#52525B]">
          <p className="font-medium text-[#09090B]">
            Did not receive the email?
          </p>
          <p className="mt-1">
            Check spam folders or request a fresh verification link below.
          </p>
        </div>

        {resendMsg && (
          <p className="mt-3 text-xs text-[#059669]">{resendMsg}</p>
        )}

        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            onClick={handleResend}
            disabled={isResending}
            className="h-9 flex-1 cursor-pointer rounded-md border border-[#E4E4E7] bg-white px-3 text-xs font-medium text-[#09090B] transition-colors hover:bg-[#F4F4F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B] disabled:opacity-60"
          >
            {isResending ? "Sending..." : "Resend verification"}
          </button>
          <Link
            href="/login"
            className="flex h-9 flex-1 items-center justify-center rounded-md bg-[#09090B] px-3 text-xs font-medium text-white transition-colors hover:bg-[#27272A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
          >
            Return to sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-[24px] font-semibold leading-[30px] tracking-[-0.025em] text-[#09090B]">
        Create your workspace
      </h1>
      <p className="mt-2 text-sm leading-5 text-[#52525B]">
        Start with an isolated fund workspace. Configure your portfolio in under
        two minutes.
      </p>

      <div className="mt-6">
        <GoogleOAuthButton nextPath="/onboarding" />
      </div>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-[#E4E4E7]" />
        <span className="text-xs text-[#71717A]">or register with email</span>
        <div className="h-px flex-1 bg-[#E4E4E7]" />
      </div>

      <form action={formAction} className="space-y-3.5" noValidate>
        <div>
          <label
            htmlFor="signup-name"
            className="mb-1.5 block text-xs font-medium text-[#09090B]"
          >
            Full name
          </label>
          <input
            id="signup-name"
            name="fullName"
            type="text"
            autoComplete="name"
            required
            placeholder="Maya Lin"
            aria-invalid={Boolean(state.fieldErrors?.fullName)}
            className="h-9 w-full rounded-md border border-[#E4E4E7] bg-white px-3 text-sm text-[#09090B] placeholder:text-[#A1A1AA] transition-colors focus:border-[#09090B] focus:outline-none focus:ring-1 focus:ring-[#09090B]"
          />
          {state.fieldErrors?.fullName?.[0] && (
            <p className="mt-1 text-xs text-[#E11D48]">
              {state.fieldErrors.fullName[0]}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="signup-email"
            className="mb-1.5 block text-xs font-medium text-[#09090B]"
          >
            Work email
          </label>
          <input
            id="signup-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="maya@northstar.vc"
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
            htmlFor="signup-password"
            className="mb-1.5 block text-xs font-medium text-[#09090B]"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="signup-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 10 characters"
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

          {/* Live 4-rule password strength feedback */}
          <div className="mt-2.5 space-y-2">
            <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
              {[1, 2, 3, 4].map((idx) => (
                <div
                  key={idx}
                  className={`h-1 rounded-full transition-colors ${
                    idx <= rules.score
                      ? rules.score === 4
                        ? "bg-[#059669]"
                        : "bg-[#09090B]"
                      : "bg-[#E4E4E7]"
                  }`}
                />
              ))}
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
              <span
                className={
                  rules.minLength ? "text-[#059669]" : "text-[#71717A]"
                }
              >
                10+ characters
              </span>
              <span
                className={
                  rules.mixedCase ? "text-[#059669]" : "text-[#71717A]"
                }
              >
                Upper &amp; lowercase
              </span>
              <span
                className={
                  rules.hasNumber ? "text-[#059669]" : "text-[#71717A]"
                }
              >
                At least one number
              </span>
              <span
                className={
                  rules.hasSymbol ? "text-[#059669]" : "text-[#71717A]"
                }
              >
                One symbol (!@#$)
              </span>
            </div>
          </div>

          {state.fieldErrors?.password?.[0] && (
            <p className="mt-1.5 text-xs text-[#E11D48]">
              {state.fieldErrors.password[0]}
            </p>
          )}
        </div>

        {state.error && (
          <div
            role="alert"
            className="rounded-md border border-[#FECDD3] bg-[#FFF1F2] px-3 py-2.5 text-xs text-[#9F1239]"
          >
            {state.error}
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="mt-1 h-10 w-full cursor-pointer rounded-md bg-[#09090B] px-4 text-sm font-medium text-white transition-colors hover:bg-[#27272A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Creating workspace..." : "Create workspace"}
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-[#52525B]">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-[#09090B] underline underline-offset-4 transition-colors hover:text-[#059669] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}

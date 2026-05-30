"use client";

import { useActionState } from "react";
import Link from "next/link";
import { useFormStatus } from "react-dom";
import { Input } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import type { AuthState } from "@/app/(auth)/actions";

type Action = (prev: AuthState, formData: FormData) => Promise<AuthState>;

interface Props {
  mode: "signin" | "signup";
  action: Action;
}

function SubmitButton({ mode }: { mode: Props["mode"] }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" loading={pending} disabled={pending}>
      {pending ? "One moment…" : mode === "signin" ? "Sign in" : "Create account"}
    </Button>
  );
}

export function AuthForm({ mode, action }: Props) {
  const [state, formAction] = useActionState<AuthState, FormData>(action, {});

  return (
    <div>
      <div className="mb-8 flex items-center gap-2.5 lg:hidden">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-ink font-display text-xl text-paper">
          T
        </span>
        <span className="font-display text-2xl">Tally</span>
      </div>

      <h1 className="font-display text-3xl tracking-tight">
        {mode === "signin" ? "Welcome back" : "Create your account"}
      </h1>
      <p className="mt-2 text-sm text-muted">
        {mode === "signin"
          ? "Sign in to pick up where you left off."
          : "Start tracking invoices in under a minute."}
      </p>

      <form action={formAction} className="mt-8 space-y-4" noValidate>
        <Input
          name="email"
          type="email"
          label="Email"
          placeholder="you@studio.com"
          autoComplete="email"
          required
        />
        <Input
          name="password"
          type="password"
          label="Password"
          placeholder="••••••••"
          autoComplete={mode === "signin" ? "current-password" : "new-password"}
          hint={
            mode === "signup" ? "Min 8 characters, one uppercase, one number." : undefined
          }
          required
        />

        {state.error && (
          <p
            role="alert"
            className="rounded-lg bg-[#f7e4e0] px-3 py-2 text-sm text-danger"
          >
            {state.error}
          </p>
        )}

        <SubmitButton mode={mode} />
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        {mode === "signin" ? (
          <>
            New to Tally?{" "}
            <Link href="/register" className="font-medium text-accent hover:underline">
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link href="/login" className="font-medium text-accent hover:underline">
              Sign in
            </Link>
          </>
        )}
      </p>
    </div>
  );
}

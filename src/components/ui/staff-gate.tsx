"use client";

import { FlaskConical, LogOut } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { getSupabase, hasBackend } from "@/lib/supabase";
import { isEmail, useForm } from "@/lib/form";
import { Button } from "./button";
import { Field, FormFailure, inputClass } from "./field";
import { LoadingRows } from "./states";
import { toast } from "./toast";

interface StaffGateProps {
  /** Reload staff-only data after sign-in. */
  onReady: () => void;
  /** Put the sample data back (demo mode). */
  onReset: () => void;
  children: ReactNode;
}

/**
 * Demo mode: the workspace is open, and says so. With Supabase: staff sign in,
 * and row level security enforces the same rule in the database.
 */
export function StaffGate({ onReady, onReset, children }: StaffGateProps) {
  return hasBackend ? (
    <SignInGate onReady={onReady}>{children}</SignInGate>
  ) : (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-panel border border-line bg-wash px-4 py-3 text-sm">
        <p className="flex items-start gap-2.5">
          <FlaskConical className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
          <span>
            <strong className="font-semibold">Demo workspace.</strong> Sample data, open to everyone. Your changes are
            saved in this browser only.
          </span>
        </p>
        <Button
          look="outline"
          small
          onClick={() => {
            onReset();
            toast("Sample data restored");
          }}
        >
          Restore sample data
        </Button>
      </div>
      {children}
    </>
  );
}

function SignInGate({ onReady, children }: { onReady: () => void; children: ReactNode }) {
  const [state, setState] = useState<"checking" | "out" | "in" | "not-staff">("checking");

  async function check() {
    try {
      const db = await getSupabase();
      const { data } = await db.auth.getSession();
      if (!data.session) return setState("out");
      const { data: staff } = await db.rpc("is_staff");
      setState(staff ? "in" : "not-staff");
      if (staff) onReady();
    } catch {
      setState("out");
    }
  }

  useEffect(() => {
    let live = true;
    getSupabase()
      .then(async (db) => {
        const { data } = await db.auth.getSession();
        if (!data.session) return live && setState("out");
        const { data: staff } = await db.rpc("is_staff");
        if (!live) return;
        setState(staff ? "in" : "not-staff");
        if (staff) onReady();
      })
      .catch(() => live && setState("out"));
    return () => {
      live = false;
    };
    // Runs once: the session is re-checked explicitly after signing in or out.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const form = useForm({ email: "", password: "" }, (v) => ({
    ...(isEmail(v.email) ? {} : { email: "Enter your work email." }),
    ...(v.password ? {} : { password: "Enter your password." }),
  }));

  async function signOut() {
    const db = await getSupabase();
    await db.auth.signOut();
    setState("out");
  }

  if (state === "checking") return <LoadingRows />;

  if (state === "in")
    return (
      <>
        <div className="mb-6 flex justify-end">
          <Button look="quiet" small onClick={signOut}>
            <LogOut className="size-4" aria-hidden /> Sign out
          </Button>
        </div>
        {children}
      </>
    );

  if (state === "not-staff")
    return (
      <div className="max-w-md space-y-4">
        <p>This account is signed in but is not on the staff list.</p>
        <Button look="outline" onClick={signOut}>
          Use another account
        </Button>
      </div>
    );

  return (
    <form
      noValidate
      className="max-w-sm space-y-5"
      onSubmit={form.submit(async ({ email, password }) => {
        const db = await getSupabase();
        const { error } = await db.auth.signInWithPassword({ email, password });
        if (error) throw new Error("That email and password do not match a staff account.");
        await check();
      })}
    >
      <p className="text-muted">Sign in with your staff account to manage this site.</p>
      <Field {...form.field("email")} label="Email">
        <input
          {...form.field("email").control}
          type="email"
          autoComplete="username"
          className={inputClass}
          value={form.values.email}
          onChange={(e) => form.set("email", e.target.value)}
        />
      </Field>
      <Field {...form.field("password")} label="Password">
        <input
          {...form.field("password").control}
          type="password"
          autoComplete="current-password"
          className={inputClass}
          value={form.values.password}
          onChange={(e) => form.set("password", e.target.value)}
        />
      </Field>
      <FormFailure message={form.failure} />
      <Button type="submit" busy={form.busy}>
        Sign in
      </Button>
    </form>
  );
}

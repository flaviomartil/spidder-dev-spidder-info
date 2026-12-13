"use client";

import clsx from "clsx";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState, type FormEvent } from "react";

const roles = [
  { id: "student", label: "Student" },
  { id: "developer", label: "Developer" },
  { id: "educator", label: "Educator" },
  { id: "other", label: "Other" },
] as const;

type Role = (typeof roles)[number]["id"];
type State = { kind: "idle" } | { kind: "sending" } | { kind: "done" } | { kind: "error"; message: string };

export function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role | null>(null);
  const [state, setState] = useState<State>({ kind: "idle" });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setState({ kind: "sending" });
    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(role ? { email, role } : { email }),
      });
      if (response.ok) {
        setState({ kind: "done" });
        return;
      }
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      setState({
        kind: "error",
        message:
          response.status === 429
            ? "Too many tries. Give it a minute."
            : (data?.error ?? "Something went wrong. Please try again."),
      });
    } catch {
      setState({ kind: "error", message: "Couldn't reach the server. Check your connection and try again." });
    }
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {state.kind === "done" ? (
        <motion.div
          key="done"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mx-auto mt-10 flex max-w-md items-center justify-center gap-3 rounded-2xl border border-venom/30 bg-venom/10 px-5 py-4 text-[15px] text-silk"
          role="status"
        >
          <span className="flex size-7 items-center justify-center rounded-full bg-venom">
            <Check className="size-4 text-on-venom" />
          </span>
          You&apos;re on the list. We&apos;ll write when a new version ships.
        </motion.div>
      ) : (
        <motion.form key="form" exit={{ opacity: 0, y: -6 }} onSubmit={submit} className="mt-10" noValidate>
          <div className="mx-auto flex max-w-md flex-col gap-2 rounded-2xl border border-white/10 bg-ink-950/80 p-1.5 backdrop-blur sm:flex-row">
            <label htmlFor="waitlist-email" className="sr-only">
              Email address
            </label>
            <input
              id="waitlist-email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 flex-1 rounded-xl bg-transparent px-4 text-[15px] text-silk placeholder:text-silk-3 focus:outline-none"
            />
            <button
              type="submit"
              disabled={state.kind === "sending"}
              className="group flex h-11 items-center justify-center gap-2 rounded-xl bg-venom px-5 text-[14px] font-medium text-on-venom transition-colors hover:bg-[#f0182a] disabled:opacity-70"
            >
              {state.kind === "sending" ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <>
                  Get updates
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </button>
          </div>

          <fieldset className="mt-5">
            <legend className="mx-auto text-[12.5px] text-silk-3">I&apos;m a… (optional)</legend>
            <div className="mt-2.5 flex flex-wrap justify-center gap-2">
              {roles.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  aria-pressed={role === r.id}
                  onClick={() => setRole((current) => (current === r.id ? null : r.id))}
                  className={clsx(
                    "rounded-full border px-3.5 py-1.5 text-[13px] transition-colors",
                    role === r.id
                      ? "border-venom/60 bg-venom/15 text-silk"
                      : "border-white/10 text-silk-3 hover:border-white/20 hover:text-silk-2",
                  )}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </fieldset>

          <p role="alert" className="mt-4 min-h-5 text-[13px] text-venom-bright">
            {state.kind === "error" ? state.message : ""}
          </p>
        </motion.form>
      )}
    </AnimatePresence>
  );
}

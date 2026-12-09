"use client";

import { AnimatePresence, motion } from "motion/react";
import clsx from "clsx";

/** A number that rolls when it changes. */
export function StatTicker({ value, label, hot }: { value: number; label: string; hot?: boolean }) {
  return (
    <div className="flex min-w-0 items-baseline gap-1.5">
      <span
        className={clsx(
          "relative inline-flex h-[1.25em] overflow-hidden font-mono text-[13px] font-semibold tabular-nums transition-colors duration-300",
          hot ? "text-venom-bright" : "text-silk",
        )}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            initial={{ y: "-100%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </span>
      <span className="truncate text-[12px] text-silk-3">{label}</span>
    </div>
  );
}

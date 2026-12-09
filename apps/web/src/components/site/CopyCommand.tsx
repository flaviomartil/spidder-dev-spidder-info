"use client";

import clsx from "clsx";
import { Check, Copy } from "lucide-react";
import { useState } from "react";

export function CopyCommand({ command, className }: { command: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard blocked (insecure origin or permissions): the text is still selectable.
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      className={clsx(
        "group flex h-11 items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] pr-3 pl-4 font-mono text-[13px] text-silk-2 transition-colors hover:border-white/20 hover:bg-white/[0.06]",
        className,
      )}
      aria-label={`Copy command: ${command}`}
    >
      <span className="text-venom-bright select-none">$</span>
      <span className="text-silk">{command}</span>
      <span className="ml-1 flex size-6 items-center justify-center rounded-md text-silk-3 transition-colors group-hover:text-silk">
        {copied ? <Check className="size-3.5 text-venom-bright" /> : <Copy className="size-3.5" />}
      </span>
    </button>
  );
}

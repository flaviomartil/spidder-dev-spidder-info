"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

/** Copy a code block's text. */
export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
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
      aria-label={copied ? "Copied" : "Copy code"}
      className="flex size-7 items-center justify-center rounded-md text-silk-3 transition-colors hover:bg-white/[0.06] hover:text-silk"
    >
      {copied ? <Check className="size-3.5 text-venom-bright" /> : <Copy className="size-3.5" />}
    </button>
  );
}

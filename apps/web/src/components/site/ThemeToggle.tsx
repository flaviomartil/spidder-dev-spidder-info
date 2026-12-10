"use client";

import { Moon, Sun } from "lucide-react";
import { THEME_KEY } from "@/lib/theme";

/**
 * Switches between dark (the default) and light. Both icons are rendered and CSS shows the right
 * one, so the server's HTML matches whatever theme the visitor saved.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const toggle = () => {
    const root = document.documentElement;
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Storage blocked: the theme still switches for this visit.
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Switch between light and dark mode"
      title="Switch between light and dark mode"
      className={className}
    >
      <Sun className="size-[18px] light:hidden" />
      <Moon className="hidden size-[18px] light:block" />
    </button>
  );
}

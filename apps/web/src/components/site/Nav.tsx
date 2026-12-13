"use client";

import clsx from "clsx";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { GithubIcon } from "@/components/brand/GithubIcon";
import { PypiIcon } from "@/components/brand/PypiIcon";
import { SpiderMark } from "@/components/brand/SpiderMark";
import { ThemeToggle } from "@/components/site/ThemeToggle";
import { Wordmark } from "@/components/brand/Wordmark";
import { nav, site } from "@/lib/site";

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // While the mobile menu is open, Escape closes it and puts focus back on the menu button.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      menuButton.current?.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5">
      <div
        className={clsx(
          "mx-auto flex h-14 max-w-6xl items-center justify-between rounded-2xl border px-3 transition-[background-color,border-color,box-shadow] duration-500 sm:px-4",
          scrolled || open
            ? "border-white/[0.08] bg-ink-900/75 shadow-[0_10px_40px_-12px_rgba(0,0,0,0.8)] backdrop-blur-xl"
            : "border-transparent bg-transparent",
        )}
      >
        <Link href="/" className="flex items-center gap-2.5" aria-label="spidder home">
          <SpiderMark variant="outline" className="h-8 w-auto" />
          <Wordmark className="h-[22px] w-auto text-silk" />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-[13.5px] whitespace-nowrap text-silk-2 transition-colors hover:text-silk"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <ThemeToggle className="flex size-9 items-center justify-center rounded-lg text-silk-2 transition-colors hover:bg-white/5 hover:text-silk" />
          <a
            href={site.githubOrg}
            target="_blank"
            rel="noreferrer"
            aria-label="spidder on GitHub"
            title="spidder on GitHub"
            className="flex size-9 items-center justify-center rounded-lg text-silk-2 transition-colors hover:bg-white/5 hover:text-silk"
          >
            <GithubIcon className="size-[19px]" />
          </a>
          <a
            href={site.pypi}
            target="_blank"
            rel="noreferrer"
            aria-label="spidder on PyPI"
            title="spidder on PyPI"
            className="flex size-9 items-center justify-center rounded-lg text-silk-2 transition-colors hover:bg-white/5 hover:text-silk"
          >
            <PypiIcon className="size-[22px]" />
          </a>
          <Link
            href="/docs/quick-start"
            className="hidden h-9 items-center rounded-lg bg-silk px-3.5 text-[13px] font-medium text-ink-950 transition-colors hover:bg-white sm:flex"
          >
            Get started
          </Link>
          <button
            ref={menuButton}
            type="button"
            className="flex size-9 items-center justify-center rounded-lg text-silk-2 hover:text-silk lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-nav"
            aria-label="Main"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="mx-auto mt-2 flex max-w-6xl flex-col rounded-2xl border border-white/[0.08] bg-ink-900/95 p-2 backdrop-blur-xl lg:hidden"
          >
            {[...nav, { href: "/docs/quick-start", label: "Get started" }, { href: "/#waitlist", label: "Get updates" }].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-4 py-3 text-[15px] text-silk-2 hover:bg-white/5 hover:text-silk"
              >
                {item.label}
              </Link>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

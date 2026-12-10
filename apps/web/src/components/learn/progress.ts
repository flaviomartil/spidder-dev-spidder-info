"use client";

import { useSyncExternalStore } from "react";

/** Which chapters this browser has marked done. Kept in localStorage; nothing is sent anywhere. */
const KEY = "spidder-learn-done";
const EVENT = "spidder-learn-progress";

function read(): string {
  try {
    return localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

/** The done chapters, as a JSON string so React can compare snapshots cheaply. */
function useDoneJson() {
  return useSyncExternalStore(subscribe, read, () => "[]");
}

export function useDone(): string[] {
  const json = useDoneJson();
  try {
    const parsed: unknown = JSON.parse(json);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function setDone(slug: string, done: boolean) {
  let list: string[] = [];
  try {
    list = JSON.parse(read());
  } catch {
    list = [];
  }
  const next = done ? [...new Set([...list, slug])] : list.filter((s) => s !== slug);
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage blocked (private mode): progress just isn't remembered.
  }
  window.dispatchEvent(new Event(EVENT));
}

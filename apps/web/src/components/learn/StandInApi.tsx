"use client";

import clsx from "clsx";
import { useSyncExternalStore } from "react";
import { LiveExample } from "@/components/docs/LiveExample";

/**
 * A small to-do API that runs in the page, so the sending demos work on a static site.
 *
 * It answers requests under /learn-api/ by wrapping window.fetch: the compiled demo calls the real
 * fetch with a real Request, exactly as it would talk to a server, and this answers it. Every request
 * it receives is logged, so a learner can see what spidder sent.
 */

type Todo = { id: number; text: string; done: boolean };
type Entry = { id: number; method: string; path: string; body: string; status: string; pending: boolean };

const DELAY_MS = 700;
const PREFIX = "/learn-api/";

const store = {
  todos: [
    { id: 1, text: "Water the plants", done: false },
    { id: 2, text: "Write the release notes", done: true },
  ] as Todo[],
  nextTodo: 3,
  log: [] as Entry[],
  nextEntry: 1,
  failNext: false,
  listeners: new Set<() => void>(),
  snapshot: { log: [] as Entry[], failNext: false },
};

function emit() {
  store.snapshot = { log: store.log, failNext: store.failNext };
  store.listeners.forEach((l) => l());
}

function json(value: unknown, status = 200, statusText = "OK") {
  return new Response(JSON.stringify(value), { status, statusText, headers: { "Content-Type": "application/json" } });
}

function answer(method: string, path: string, body: unknown): Response {
  const match = path.match(/^\/learn-api\/todos(?:\/(\d+))?$/);
  if (!match) return new Response("Not Found", { status: 404, statusText: "Not Found" });
  const id = match[1] ? Number(match[1]) : null;

  if (id === null && method === "GET") return json(store.todos);
  if (id === null && method === "POST") {
    const text = typeof body === "object" && body && "text" in body ? String((body as { text: unknown }).text) : "";
    const todo = { id: store.nextTodo++, text, done: false };
    store.todos = [...store.todos, todo];
    return json(todo, 201, "Created");
  }
  const todo = store.todos.find((t) => t.id === id);
  if (!todo) return new Response("Not Found", { status: 404, statusText: "Not Found" });
  if (method === "PATCH") {
    const changed = { ...todo, ...(typeof body === "object" && body ? body : {}) } as Todo;
    store.todos = store.todos.map((t) => (t.id === id ? changed : t));
    return json(changed);
  }
  if (method === "DELETE") {
    store.todos = store.todos.filter((t) => t.id !== id);
    return new Response(null, { status: 204, statusText: "No Content" });
  }
  return new Response("Method Not Allowed", { status: 405, statusText: "Method Not Allowed" });
}

let installed = false;

/** Answer /learn-api/ in this page; pass everything else to the real fetch. Installed once, never removed. */
function install() {
  if (installed) return;
  installed = true;
  const realFetch = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = new Request(input, init);
    const url = new URL(request.url);
    if (!url.pathname.startsWith(PREFIX)) return realFetch(input, init);

    const raw = request.method === "GET" || request.method === "HEAD" ? "" : await request.text();
    let body: unknown = raw;
    if (raw && request.headers.get("Content-Type")?.includes("application/json")) body = JSON.parse(raw);

    const entry: Entry = { id: store.nextEntry++, method: request.method, path: url.pathname, body: raw, status: "…", pending: true };
    store.log = [...store.log.slice(-7), entry];
    emit();
    const finish = (status: string) => {
      store.log = store.log.map((e) => (e.id === entry.id ? { ...e, status, pending: false } : e));
      emit();
    };

    // Wait, as a network would. Aborting counts only while waiting: the runtime also aborts a request that has
    // already been answered when its component goes away, and that answer must stay logged as it was.
    await new Promise<void>((resolve, reject) => {
      const onAbort = () => {
        clearTimeout(timer);
        finish("cancelled");
        reject(new DOMException("The request was cancelled.", "AbortError"));
      };
      const timer = setTimeout(() => {
        request.signal.removeEventListener("abort", onAbort);
        resolve();
      }, DELAY_MS);
      request.signal.addEventListener("abort", onAbort, { once: true });
    });

    if (store.failNext && request.method !== "GET") {
      store.failNext = false;
      finish("500 Internal Server Error");
      return new Response("Internal Server Error", { status: 500, statusText: "Internal Server Error" });
    }
    const response = answer(request.method, url.pathname, body);
    finish(`${response.status} ${response.statusText}`);
    return response;
  };
}

function subscribe(listener: () => void) {
  store.listeners.add(listener);
  return () => store.listeners.delete(listener);
}

// Installed when this module loads in the browser, before any demo on the page mounts and fetches.
if (typeof window !== "undefined") install();

const serverSnapshot = { log: [] as Entry[], failNext: false };

/** A live demo that talks to the stand-in server, with the server's request log below it. */
export function StandInApi({ src, exportName, title }: { src: string; exportName: string; title: string }) {
  const { log, failNext } = useSyncExternalStore(subscribe, () => store.snapshot, () => serverSnapshot);

  return (
    <div>
      <LiveExample src={src} exportName={exportName} title={title} />
      <div className="keep-dark -mt-3 mb-6 overflow-hidden rounded-xl border border-white/[0.08] bg-ink-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-2.5">
          <span className="text-[12.5px] text-silk-2">
            Stand-in server <span className="text-silk-3">· runs in your browser, answers after {DELAY_MS} ms</span>
          </span>
          <label className="flex cursor-pointer items-center gap-2 text-[12.5px] text-silk-2">
            <input
              type="checkbox"
              checked={failNext}
              onChange={(e) => {
                store.failNext = e.target.checked;
                emit();
              }}
              className="accent-red-600"
            />
            Fail the next change
          </label>
        </div>
        <ol className="max-h-56 overflow-y-auto px-4 py-2 font-mono text-[12px]" data-lenis-prevent aria-live="polite">
          {log.length === 0 && <li className="py-1 text-silk-3">No requests yet.</li>}
          {log.map((e) => (
            <li key={e.id} className="flex flex-wrap items-baseline gap-x-2 py-1">
              <span className="w-14 shrink-0 text-venom-bright">{e.method}</span>
              <span className="text-silk">{e.path}</span>
              {e.body && <span className="truncate text-silk-3">{e.body}</span>}
              <span
                className={clsx(
                  "ml-auto shrink-0",
                  e.pending ? "text-silk-3" : e.status.startsWith("2") ? "text-emerald-300" : "text-amber-300",
                )}
              >
                {e.status}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { LiveSpidder, NO_CHANGES, type DomStats } from "@/components/live/LiveSpidder";
import { StatTicker } from "@/components/live/StatTicker";

/** The compiled keyed-list demo, with its DOM work counted live. */
export function ListLab() {
  const [stats, setStats] = useState<DomStats>(NO_CHANGES);

  return (
    <div className="keep-dark flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-ink-900">
      <div className="flex h-11 items-center justify-between gap-3 border-b border-white/[0.07] px-4">
        <span className="font-mono text-[12px] text-silk">keyed_rows.py</span>
        <span className="text-[11.5px] text-silk-3">running live · try the buttons</span>
      </div>
      <div className="flex-1 p-4 sm:p-5">
        <LiveSpidder src="/live/keyed_rows.js" exportName="KeyedRows" onChange={setStats} />
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-white/[0.07] px-4 py-3 sm:grid-cols-4">
        <StatTicker value={stats.moved} label="moved" hot={stats.moved > 0} />
        <StatTicker value={stats.created} label="created" hot={stats.created > 0} />
        <StatTicker value={stats.removed} label="removed" hot={stats.removed > 0} />
        <StatTicker value={stats.text} label="text writes" hot={stats.text > 0} />
      </div>
    </div>
  );
}

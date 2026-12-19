import json
import random
import re
from collections import Counter
from datetime import date, timedelta
from itertools import groupby
from statistics import mean, median

from spidder import button, component, div, h3, li, p, span, state, textarea, ul

PROMPTS = [
    "What made you smile today?",
    "What did you learn?",
    "Who helped you, and how?",
    "What would you do differently?",
    "What are you looking forward to?",
]

ONE_DAY = timedelta(days=1)

FIRST_ENTRIES = [
    {"day": date(2026, 12, 7), "text": "Started the journal. Rain all day, so I read by the window."},
    {"day": date(2026, 12, 9), "text": "Long walk by the river. The river was loud after the rain."},
    {"day": date(2026, 12, 14), "text": "Baked bread for the first time. The bread was dense but the kitchen smelled wonderful."},
    {"day": date(2026, 12, 15), "text": "Called my sister. We planned a walk for the weekend."},
    {"day": date(2026, 12, 18), "text": "Finished the book I started on the first day. A quiet, good day."},
]


def words(text):
    return re.findall(r"[a-z']+", text.lower())


def top_words(entries):
    counts = Counter()
    for entry in entries:
        counts.update([w for w in words(entry["text"]) if len(w) > 4])
    return ", ".join([f"{w} ×{n}" for w, n in counts.most_common(3)])


def lengths(entries):
    sizes = [len(words(entry["text"])) for entry in entries]
    return f"{mean(sizes):.1f} words on average, {median(sizes):.1f} in the middle"


def week_of(day):
    return day - timedelta(days=day.weekday())


def by_week(entries):
    weeks = []
    for monday, group in groupby(sorted(entries, key=lambda e: e["day"]), key=lambda e: week_of(e["day"])):
        n = len(list(group))
        weeks.append(f"Week of {monday:%d %b}: {n} {'entry' if n == 1 else 'entries'}")
    return weeks


def entry_for(entries, day):
    for entry in entries:
        if entry["day"] == day:
            return entry["text"]
    return ""


def save(entries, day, text):
    kept = [entry for entry in entries if entry["day"] != day]
    if text.strip():
        kept.append({"day": day, "text": text.strip()})
    return sorted(kept, key=lambda e: e["day"])


def export(entries):
    rows = [{"day": entry["day"].isoformat(), "text": entry["text"]} for entry in entries]
    return json.dumps(rows, indent=1, ensure_ascii=False)


def import_entries(text):
    try:
        rows = json.loads(text)
    except json.JSONDecodeError as error:
        return None, f"That isn't JSON: {error}"
    try:
        entries = [{"day": date.fromisoformat(row["day"]), "text": row["text"]} for row in rows]
    except (KeyError, TypeError, ValueError):
        return None, "Each entry needs a \"day\" like 2026-12-18 and a \"text\"."
    return entries, f"Read {len(entries)} entries."


@component
def Journal():
    entries, set_entries = state(FIRST_ENTRIES)
    day, set_day = state(date(2026, 12, 18))
    draft, set_draft = state(entry_for(FIRST_ENTRIES, date(2026, 12, 18)))
    prompt, set_prompt = state(PROMPTS[0])
    pasted, set_pasted = state("")
    message, set_message = state("")
    since = (day - entries[0]["day"]).days if entries else 0
    return div(
        div(
            button("◀", on_click=lambda: (set_draft(entry_for(entries, day - ONE_DAY)), set_day(day - ONE_DAY)),
                   className="rounded bg-white/10 px-2"),
            span(f"{day:%A %d %B %Y}", className="day font-semibold"),
            button("▶", on_click=lambda: (set_draft(entry_for(entries, day + ONE_DAY)), set_day(day + ONE_DAY)),
                   className="rounded bg-white/10 px-2"),
            span(f"day {since + 1} of the journal", className="text-sm text-silk-3"),
            className="flex items-center gap-3",
        ),
        p(prompt, " ",
          button("Another prompt", on_click=lambda: set_prompt(random.choice(PROMPTS)), className="text-sm underline"),
          className="prompt text-sm text-silk-3"),
        textarea(value=draft, on_input=set_draft, rows=3,
                 className="w-full rounded border border-white/15 bg-transparent px-2 py-1"),
        button("Save this day", on_click=lambda: set_entries(save(entries, day, draft)),
               className="save rounded bg-white/10 px-3 py-1"),
        h3("Across the journal", className="mt-4 font-semibold"),
        ul(
            li(f"{len(entries)} entries: {lengths(entries)}" if entries else "No entries yet", className="stats"),
            li(f"Most used: {top_words(entries)}" if entries else "", className="top"),
            [li(line, key=line, className="week") for line in by_week(entries)],
            className="space-y-1 text-sm",
        ),
        h3("Export and import", className="mt-4 font-semibold"),
        p(export(entries), className="export whitespace-pre-wrap font-mono text-xs text-silk-3 max-h-32 overflow-auto"),
        textarea(value=pasted, on_input=set_pasted, rows=2, placeholder="Paste exported JSON here",
                 className="w-full rounded border border-white/15 bg-transparent px-2 py-1 font-mono text-xs"),
        button("Import", on_click=lambda: (set_entries(import_entries(pasted)[0] or entries),
                                           set_message(import_entries(pasted)[1])),
               className="import rounded bg-white/10 px-3 py-1"),
        p(message, className="message text-sm"),
        className="space-y-2",
    )

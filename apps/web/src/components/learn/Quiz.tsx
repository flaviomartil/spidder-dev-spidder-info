"use client";

import clsx from "clsx";
import { Check, X } from "lucide-react";
import { useState } from "react";

export type QuizQuestion = {
  question: string;
  options: { text: string; correct?: boolean }[];
  /** Shown once an answer is picked: why the right answer is right. */
  explanation: string;
};

/** Render `code` spans in a short string. */
function Inline({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`)/).map((part, i) =>
        part.startsWith("`") ? (
          <code key={i} className="rounded border border-white/[0.07] bg-white/[0.04] px-1 font-mono text-[0.88em] text-silk">
            {part.slice(1, -1)}
          </code>
        ) : (
          part
        ),
      )}
    </>
  );
}

function Question({ q, n }: { q: QuizQuestion; n: number }) {
  const [picked, setPicked] = useState<number | null>(null);
  const answered = picked !== null;
  const right = answered && q.options[picked].correct;

  return (
    <div className="rounded-xl border border-white/[0.08] bg-ink-900 p-5">
      <p className="text-[15px] font-medium text-silk">
        <span className="mr-2 font-mono text-[12px] text-venom-bright">Q{n}</span>
        <Inline text={q.question} />
      </p>
      <ul className="mt-4 flex flex-col gap-2">
        {q.options.map((o, i) => {
          const isPicked = picked === i;
          return (
            <li key={i}>
              <button
                type="button"
                disabled={answered}
                onClick={() => setPicked(i)}
                className={clsx(
                  "flex w-full items-start gap-3 rounded-lg border px-3.5 py-2.5 text-left text-[14px] transition-colors",
                  !answered && "border-white/10 text-silk-2 hover:border-white/25 hover:text-silk",
                  answered && o.correct && "border-emerald-400/40 bg-emerald-400/[0.07] text-silk",
                  answered && isPicked && !o.correct && "border-venom/50 bg-venom/[0.08] text-silk",
                  answered && !isPicked && !o.correct && "border-white/[0.06] text-silk-3",
                )}
              >
                <span className="mt-[3px] flex size-4 shrink-0 items-center justify-center">
                  {answered && o.correct ? (
                    <Check className="size-4 text-emerald-300" />
                  ) : answered && isPicked ? (
                    <X className="size-4 text-venom-bright" />
                  ) : (
                    <span className="size-2 rounded-full border border-white/25" />
                  )}
                </span>
                <span>
                  <Inline text={o.text} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {answered && (
        <div className="mt-4 flex items-start justify-between gap-4">
          <p className="text-[14px] leading-relaxed text-silk-2">
            <span className={clsx("font-medium", right ? "text-emerald-300" : "text-venom-bright")}>
              {right ? "Right. " : "Not quite. "}
            </span>
            <Inline text={q.explanation} />
          </p>
          <button type="button" onClick={() => setPicked(null)} className="shrink-0 text-[12px] text-silk-3 underline hover:text-silk">
            Try again
          </button>
        </div>
      )}
    </div>
  );
}

/** A short self-check at the end of a chapter. Nothing is graded or stored. */
export function Quiz({ questions }: { questions: QuizQuestion[] }) {
  return (
    <div className="my-6 flex flex-col gap-4">
      {questions.map((q, i) => (
        <Question key={q.question} q={q} n={i + 1} />
      ))}
    </div>
  );
}

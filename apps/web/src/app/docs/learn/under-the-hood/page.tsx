import type { Metadata } from "next";
import { CodeBlock } from "@/components/docs/CodeBlock";
import { A, C, Callout, H3, List, P, Strong, Table } from "@/components/docs/prose";
import { ChapterLayout, Definition, Part, Recap, Timeline } from "@/components/learn/ChapterLayout";
import { Quiz } from "@/components/learn/Quiz";
import { SignalLab } from "@/components/learn/SignalLab";
import { readDemo, readLearnDemo } from "@/lib/demos";
import { chapterHref, chapterIndex } from "@/lib/learn";

export const metadata: Metadata = { title: "Under the hood: signals and effects · Learn" };

/** One top-level function of the runtime, from its first line to its closing brace. */
function fn(source: string, signature: string): string {
  const start = source.indexOf(signature);
  if (start === -1) throw new Error(`under-the-hood: ${signature} not found in runtime.js`);
  const end = source.indexOf("\n}\n", start);
  return source.slice(start, end + 2);
}

/** The runtime's own declaration of a top-level variable, with the comment above it. */
function decl(source: string, name: string): string {
  const at = source.indexOf(name);
  if (at === -1) throw new Error(`under-the-hood: ${name} not found in runtime.js`);
  const lineStart = source.lastIndexOf("\n", at) + 1;
  const commentStart = source.lastIndexOf("/**", lineStart);
  const lineEnd = source.indexOf("\n", at);
  return source.slice(commentStart, lineEnd);
}

export default async function Page() {
  const [runtime, counter] = await Promise.all([readDemo("public/live/learn/runtime.js"), readLearnDemo("counter")]);
  const signal = fn(runtime, "export function signal(");
  const effect = fn(runtime, "export function effect(");
  const run = fn(runtime, "function run(node)");
  const schedule = fn(runtime, "function schedule(node)");
  const scope = fn(runtime, "function scope(fn)");
  const current = decl(runtime, "let CURRENT = null;");
  const clickLine = counter.compiled.split("\n").find((l) => l.includes("addEventListener"))?.trim() ?? "";
  const effectLine = counter.compiled.split("\n").find((l) => l.includes("__rt.effect("))?.trim() ?? "";

  return (
    <ChapterLayout
      slug="under-the-hood"
      learn={[
        "read the real code of a signal and an effect, the two pieces every wire is made of",
        "see how reading a value inside an effect subscribes to it, which is why there are no dependency lists",
        "watch batching, equal-value skipping and changing dependencies happen, in the real runtime",
        "follow one click from the event to the text node, and learn how removed parts of the page stop updating",
      ]}
    >
      <Part id="two-pieces" kind="concept" title="Two pieces make every wire">
        <P>
          In <A href={chapterHref("how-pages-update")}>chapter {chapterIndex("how-pages-update") + 1}</A> you saw what
          surgical updates do, and in <A href={chapterHref("wires")}>chapter {chapterIndex("wires") + 1}</A> you read the
          wires the compiler makes. This chapter opens the box. spidder&apos;s runtime is one small JavaScript file that
          ships with your app, and everything it does rests on two ideas:
        </P>
        <Table
          head={["In your Python", "Becomes in the runtime"]}
          rows={[
            [<C key="a">count, set_count = state(0)</C>, <>a <Strong key="b">signal</Strong>: a value that remembers who reads it</>],
            ["each wire", <>an <Strong key="b">effect</Strong>: a tiny function that writes one thing, and runs again when what it read changes</>],
          ]}
        />
        <P>
          Every code sample in this chapter is the runtime itself, read from the file this site runs. Nothing is
          simplified.
        </P>
      </Part>

      <Part id="signal" kind="concept" title="A signal: a value that remembers its readers">
        <Definition term="Signal">
          A box holding one value, plus the set of effects that have read it. Reading it inside an effect adds that effect
          to the set; setting it tells everything in the set to run again.
        </Definition>
        <CodeBlock lang="javascript" title="runtime.js: signal" code={signal} />
        <List>
          <li>
            <C>subscribers</C> is the set of effects that read this signal. It starts empty.
          </li>
          <li>
            <C>get()</C> returns the value, but first checks <C>CURRENT</C>, the effect that is running right now. If
            there is one, that effect is added to <C>subscribers</C>. <Strong>Reading is subscribing.</Strong>
          </li>
          <li>
            <C>set(next)</C> does nothing if the new value is the same as the old one (<C>Object.is</C>). Otherwise it
            stores the value and schedules every subscriber to run.
          </li>
        </List>
      </Part>

      <Part id="effect" kind="concept" title="An effect: a function that runs again when its inputs change">
        <Definition term="Effect">
          A small function that does one job, such as writing one text node, and that runs again whenever a signal it read
          changes. Each wire the compiler makes is one effect.
        </Definition>
        <CodeBlock lang="javascript" title="runtime.js: CURRENT" code={current} />
        <CodeBlock lang="javascript" title="runtime.js: effect" code={effect} />
        <CodeBlock lang="javascript" title="runtime.js: run" code={run} />
        <P>Put together, the first run of an effect goes like this:</P>
        <Timeline
          steps={[
            { label: "effect(fn)", body: <>Makes a node for the effect, with an empty set of <C>sources</C>, and runs it straight away.</> },
            { label: "run sets CURRENT", body: <>While <C>fn</C> runs, <C>CURRENT</C> points at this effect.</> },
            { label: "fn reads signals", body: <>Each <C>.get()</C> sees <C>CURRENT</C> and adds this effect to that signal&apos;s subscribers.</> },
            { label: "run restores CURRENT", body: <>When <C>fn</C> finishes, the effect is subscribed to exactly the signals it read. Nothing was declared.</> },
          ]}
        />
        <P>This is the wire for &quot;Clicks: N&quot; in the compiled counter:</P>
        <CodeBlock lang="javascript" code={effectLine} />
        <P>
          It reads <C>count</C>, so it subscribes to <C>count</C>, and from then on every change to <C>count</C> runs it
          again and rewrites that one text node.
        </P>
      </Part>

      <Part id="no-deps" kind="concept" title="Why there are no dependency lists">
        <P>
          In React you write <C>useEffect(fn, [a, b])</C> and list by hand what the effect depends on. Forget one and the
          effect goes stale; add one too many and it runs for nothing. In spidder there is nothing to list, because the
          runtime records what the effect <Strong>actually read</Strong>, every time it runs.
        </P>
        <P>
          Look again at <C>run</C>: its first step is <C>unsubscribe(node)</C>, which drops every subscription from the
          last run before running again. So the dependencies are rebuilt on each run, and they follow the code&apos;s
          real path:
        </P>
        <CodeBlock lang="javascript" code={`effect(() => show.get() ? "Hello, " + name.get() : "(greeting hidden)")`} />
        <P>
          While <C>show</C> is true, this effect reads both <C>show</C> and <C>name</C>. When <C>show</C> becomes false,
          it runs again, reads only <C>show</C>, and is no longer subscribed to <C>name</C>. Renaming then costs it
          nothing. You will see exactly that in the lab below: effect D.
        </P>
      </Part>

      <Part id="batching" kind="concept" title="Batching: many changes, one update">
        <Definition term="Batching">
          Collecting several changes and running the affected effects once, after all of them, instead of once per change.
        </Definition>
        <CodeBlock lang="javascript" title="runtime.js: schedule" code={schedule} />
        <List>
          <li>
            <C>PENDING</C> is a set, so an effect scheduled three times is still in it once.
          </li>
          <li>
            The effects don&apos;t run immediately. <C>queueMicrotask</C> asks the browser to run the flush as soon as the
            current code, your whole handler, has finished.
          </li>
          <li>
            So a handler that sets the same value three times, or sets two values in a tuple, still runs each affected
            effect once, with the final values.
          </li>
        </List>
      </Part>

      <Part id="lab" kind="build" title="Watch the real runtime work">
        <P>
          This lab loads spidder&apos;s runtime into the page, creates three signals and four effects, and logs every time
          an effect runs. Try each button, and read the log:
        </P>
        <SignalLab />
        <List ordered>
          <li>
            <Strong>count + 1</Strong>: &quot;handler finished&quot; comes first, then A and B run. C and D don&apos;t,
            because they never read <C>count</C>.
          </li>
          <li>
            <Strong>count + 1, three times</Strong>: A and B run once each, with the final value. That is batching.
          </li>
          <li>
            <Strong>count to the same value</Strong>: nothing runs at all. <C>Object.is</C> saw no change.
          </li>
          <li>
            <Strong>rename</Strong>: C and D run. Then <Strong>hide greeting</Strong>, and rename again: only C runs, because D
            dropped its subscription to <C>name</C> when it stopped reading it.
          </li>
          <li>
            Click <Strong>count + 1</Strong> until the count reaches 5, and watch B&apos;s text change.
          </li>
        </List>
      </Part>

      <Part id="click" kind="concept" title="One click, end to end">
        <P>Here is everything that happens when you click the counter&apos;s button, with the real lines involved:</P>
        <CodeBlock lang="javascript" title="counter.js: the click" code={clickLine} />
        <Timeline
          steps={[
            { label: "The browser fires click", body: <>It calls the listener the compiled code attached once, when the page was built.</> },
            { label: "The handler runs", body: <><C>count.get()</C> reads 0 (no effect is running, so nothing subscribes), and <C>set_count(1)</C> calls <C>count.set(1)</C>.</> },
            { label: "set schedules", body: <><C>count</C>&apos;s two subscribers, the two text effects, go into <C>PENDING</C>. A flush is queued.</> },
            { label: "The handler ends", body: <>Nothing on the page has changed yet.</> },
            { label: "The flush runs", body: <>Each effect runs: it unsubscribes, reads <C>count</C> again (subscribing again), and sets its text node&apos;s <C>.data</C>.</> },
            { label: "The browser redraws", body: <>Two text nodes changed, so that is all it has to redraw.</> },
          ]}
        />
        <Callout kind="note" title="What did not happen">
          No component function ran. No tree was built. Nothing was compared. The button, the container and the
          paragraphs themselves were never touched.
        </Callout>
      </Part>

      <Part id="ownership" kind="concept" title="Ownership: parts of the page that go away">
        <P>
          Pages don&apos;t only change text. A conditional swaps one part of the page for another, and a list removes
          rows. The effects inside a removed part must stop, or they would keep writing to nodes nobody can see, and keep
          them from being freed.
        </P>
        <Definition term="Ownership">
          Every effect belongs to the part of the page that created it: a component, a branch of a conditional, or a row of
          a list. When that part is removed, all of its effects are stopped with it.
        </Definition>
        <CodeBlock lang="javascript" title="runtime.js: scope" code={scope} />
        <List>
          <li>
            <C>scope(fn)</C> builds a part of the page with <C>OWNER</C> pointing at a fresh list of cleanups.
          </li>
          <li>
            Every <C>effect</C> created while it builds adds its own disposer to that list (look back at <C>effect</C>: the
            line with <C>OWNER.push</C>).
          </li>
          <li>
            It returns the part and a function that runs every cleanup. Calling it stops every effect that part made.
          </li>
        </List>
        <H3>Where scopes are used</H3>
        <Table
          head={["Runtime function", "Makes a scope for", "Disposes it when"]}
          rows={[
            [<C key="a">mount</C>, "your whole app", <>you call the <C key="b">unmount</C> it returns</>],
            [<C key="a">when</C>, "each branch of a conditional", "the condition flips and the branch is swapped out"],
            [<C key="a">each</C>, "each row of a list", "the row's key disappears from the list"],
          ]}
        />
        <P>
          <C>when</C> also tracks only whether its condition is truthy. If <C>count &gt; 0</C> stays true as the count
          goes from 1 to 2, the branch is left alone. And <C>each</C> keeps every row whose key survives, gives it the new
          item through its own signal, and moves the fewest rows it can, using the longest run of rows already in order.
          Those are the details behind <A href={chapterHref("conditionals")}>chapter {chapterIndex("conditionals") + 1}</A> and{" "}
          <A href={chapterHref("lists")}>chapter {chapterIndex("lists") + 1}</A>.
        </P>
      </Part>

      <Part id="size" kind="concept" title="Small enough to read">
        <P>
          That is the core of the runtime: a signal, an effect, a scheduler and scopes, plus <C>when</C>, <C>each</C> and{" "}
          <C>mount</C> built on them, and helpers that make JavaScript follow Python&apos;s rules for truthiness,{" "}
          <C>==</C> and <C>str()</C>. Open <C>runtime.js</C> in your own build output and read it: it is meant to be read.
          A release build ships only the parts your app uses (
          <A href={chapterHref("release")}>chapter {chapterIndex("release") + 1}</A>).
        </P>
      </Part>

      <Part id="check" kind="concept" title="Check yourself">
        <Quiz
          questions={[
            {
              question: "How does an effect come to depend on `count`?",
              options: [
                { text: "The compiler passes it a list of dependencies" },
                { text: "It reads `count.get()` while it runs, and the signal records it as a subscriber", correct: true },
                { text: "Every effect depends on every signal" },
              ],
              explanation: "While an effect runs it is `CURRENT`, and every signal it reads adds it to its subscribers. Reading is subscribing.",
            },
            {
              question: "A handler sets `count` three times. How many times does an effect reading `count` run?",
              options: [{ text: "Three times" }, { text: "Once, after the handler, with the final value", correct: true }, { text: "Not at all" }],
              explanation: "Scheduled effects go into a set and run in one flush after the handler finishes. That is batching.",
            },
            {
              question: "`count.set(5)` when `count` is already 5. What runs?",
              options: [{ text: "Every effect that reads count" }, { text: "Nothing", correct: true }, { text: "Only the first effect" }],
              explanation: "`set` compares with `Object.is` and stops if nothing changed.",
            },
            {
              question: "A conditional branch is hidden. What happens to the effects inside it?",
              options: [
                { text: "They keep running, but their writes are invisible" },
                { text: "They are disposed with the branch's scope, and never run again", correct: true },
                { text: "They pause until the branch shows again" },
              ],
              explanation: "Each branch is built in its own scope. Removing it runs the scope's cleanups, which stop its effects. Showing it again builds a fresh branch.",
            },
          ]}
        />
      </Part>

      <Part id="recap" kind="concept" title="Recap">
        <Recap
          points={[
            <>State becomes a <Strong>signal</Strong>: a value plus the set of effects that read it.</>,
            <>Each wire is an <Strong>effect</Strong>. While it runs, every signal it reads subscribes it. That is why there are no dependency lists.</>,
            <>Setting a signal schedules its subscribers; equal values are skipped, and changes are <Strong>batched</Strong> into one flush after the handler.</>,
            <>Effects belong to a scope. When a branch, a row or the app is removed, its effects stop with it.</>,
          ]}
        />
      </Part>
    </ChapterLayout>
  );
}

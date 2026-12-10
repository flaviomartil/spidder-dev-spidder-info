import type { Metadata } from "next";
import { CodeBlock } from "@/components/docs/CodeBlock";
import { LiveExample } from "@/components/docs/LiveExample";
import { A, C, Callout, H3, List, P, Step, Strong, Table } from "@/components/docs/prose";
import { ChapterLayout, Definition, Part, Recap } from "@/components/learn/ChapterLayout";
import { Quiz } from "@/components/learn/Quiz";
import { WireMap } from "@/components/learn/WireMap";
import { ErrorTerminal } from "@/components/sections/ErrorTerminal";
import { readError, readLearnDemo } from "@/lib/demos";
import { chapterHref, chapterIndex } from "@/lib/learn";

export const metadata: Metadata = { title: "Live values and state · Learn" };

export default async function Page() {
  const [counter, card, assignment, typo] = await Promise.all([
    readLearnDemo("counter"),
    readLearnDemo("card"),
    readError("assignment"),
    readError("typo"),
  ]);

  return (
    <ChapterLayout
      slug="live-values"
      learn={[
        "learn what a live value is, and the three places live values come from",
        "declare state, and understand why it comes as a pair of names",
        "see that anything computed from a live value is live too, with nothing to mark",
        "build a counter, and check which parts of the page can change",
      ]}
    >
      <Part id="change" kind="concept" title="A page that can change">
        <P>
          The profile card you built in <A href={chapterHref("first-component")}>chapter {chapterIndex("first-component") + 1}</A> never changes. Once it is
          built, nothing on it is ever written again. Ask the compiler and it says so:
        </P>
        <WireMap explain={card.explain} />
        <P>
          &quot;No live values&quot; means nothing in the card can change. That is fine for a card, but an app has to
          react: a click adds one to a count, a tick moves a task to done. For that, a component needs values that can
          change. spidder calls them <Strong>live values</Strong>.
        </P>
        <Definition term="Live value">
          Anything that can change while the page is open. Live values come from three places: a component&apos;s{" "}
          <Strong>state</Strong>, a <Strong>prop</Strong> whose caller passes something that changes, and the{" "}
          <Strong>item of a list row</Strong>. Anything computed from a live value is live too.
        </Definition>
        <P>
          This chapter covers the first source, state. Props come in{" "}
          <A href={chapterHref("props")}>chapter {chapterIndex("props") + 1}</A> and list items in <A href={chapterHref("lists")}>chapter {chapterIndex("lists") + 1}</A>.
          They all behave the same way, so what you learn here carries over.
        </P>
      </Part>

      <Part id="state" kind="concept" title="State: a live value the component owns">
        <P>You declare state with one line at the top of the component body:</P>
        <CodeBlock lang="python" code={`count, set_count = state(0)`} />
        <P>That line gives you two names:</P>
        <Table
          head={["Name", "What it is", "Where you use it"]}
          rows={[
            [<C key="a">count</C>, "The current value. It starts as 0.", "In the view: anywhere you want to show it or compute from it."],
            [<C key="b">set_count</C>, "The setter. Calling it gives count a new value.", "In event handlers, like a button's on_click."],
          ]}
        />
        <H3>Why a pair, and not a plain variable?</H3>
        <P>
          In ordinary Python you would write <C>count = 0</C> and later <C>count = count + 1</C>. That can&apos;t work
          here, and the reason is the idea from <A href={chapterHref("built-once")}>chapter {chapterIndex("built-once") + 1}</A>: the component body runs
          only once. A reassignment would have nothing to tell. No code would run again to notice that{" "}
          <C>count</C> changed, so the page would go on showing 0.
        </P>
        <P>
          The setter solves this. Calling <C>set_count(5)</C> does two things: it stores 5, and it tells every part of
          the page that shows <C>count</C> to update. The value and the &quot;tell everyone&quot; are tied together, so
          you can&apos;t do one without the other.
        </P>
        <Callout kind="note" title="The rules">
          Unpack <C>state(...)</C> into exactly two names. Declare it at the top of the body, before <C>return</C>. The
          only way to change the value is to call the setter.
        </Callout>
        <H3>The starting value decides the kind</H3>
        <P>
          <C>state(0)</C> holds a number, <C>state(False)</C> a bool, <C>state(&quot;&quot;)</C> a string,{" "}
          <C>state([])</C> a list and <C>state({"{}"})</C> a dict. The compiler remembers the kind, and uses it to keep
          Python&apos;s rules where JavaScript&apos;s differ: for example, an empty list is false in Python, as you
          would expect.
        </P>
      </Part>

      <Part id="computed" kind="concept" title="Computed values are live too">
        <P>Once you have one live value, everything you compute from it is live as well:</P>
        <CodeBlock
          lang="python"
          code={`f"Clicks: {count}"                          # live: reads count
"Keep going." if count < 5 else "Enough"    # live: reads count
count + 1                                   # live: reads count
"Hello"                                     # not live: reads nothing`}
        />
        <P>
          You never mark a value as live, wrap it in anything, or list what it depends on. The compiler reads each
          expression and sees which live values it uses. If an expression uses none, it is a constant: it is written
          once when the page is built, and never again.
        </P>
        <Callout kind="tip" title="If you know React">
          This is where the hooks you might expect, such as <C>useMemo</C> or a dependency array, would go. spidder has
          none, because the compiler already knows what each expression reads.{" "}
          <A href={chapterHref("recap")}>Chapter {chapterIndex("recap") + 1}</A> explains why they aren&apos;t needed.
        </Callout>
      </Part>

      <Part id="build" kind="build" title="Build a counter">
        <Step n={1} title="Write it">
          <P>
            Create <C>counter.py</C>. It has one piece of state and two lines of text that read it.
          </P>
          <CodeBlock lang="python" title="counter.py" code={counter.python} />
          <List>
            <li>
              <C>count, set_count = state(0)</C> declares the state.
            </li>
            <li>
              <C>f&quot;Clicks: {"{count}"}&quot;</C> and the conditional text are computed from it, so both are live.
            </li>
            <li>
              The button&apos;s <C>on_click</C> calls the setter. You will learn about handlers properly in{" "}
              <A href={chapterHref("events")}>chapter {chapterIndex("events") + 1}</A>.
            </li>
          </List>
        </Step>
        <Step n={2} title="Run it">
          <CodeBlock lang="bash" title="Terminal" code={`spidderc dev counter.py\n# open http://127.0.0.1:8000/`} />
          <P>Leave it running. Every time you save the file, the page reloads with your change.</P>
        </Step>
        <Step n={3} title="Try it">
          <P>
            This is <C>counter.py</C>, compiled and running. Click it a few times and watch the count of DOM writes in the
            corner.
          </P>
          <LiveExample src="/live/learn/counter.js" exportName="Counter" title="counter.py, compiled and running" />
          <P>
            Each click adds <Strong>two</Strong> writes: one for &quot;Clicks: N&quot;, and one for the line below it. The
            button and its label are never written, because nothing about them can change.
          </P>
        </Step>
        <Step n={4} title="Ask the compiler what can change">
          <P>Run this in a second terminal, while the dev server keeps going:</P>
          <WireMap explain={counter.explain} />
          <P>
            The report lists <C>count</C> as the one live value, and the two text nodes it writes. Those links from a
            value to what it writes are called <Strong>wires</Strong>, and they are the subject of the next chapter.
          </P>
        </Step>
      </Part>

      <Part id="mistakes" kind="build" title="Mistakes you will make">
        <P>
          The compiler rejects these with the line, the column and a hint. Here are its real messages, captured when this
          site was built.
        </P>
        <div className="my-6">
          <ErrorTerminal
            errors={[
              { id: "assignment", label: "A plain assignment", file: "assignment.py", output: assignment },
              { id: "typo", label: "A typo", file: "typo.py", output: typo },
            ]}
          />
        </div>
        <List>
          <li>
            <Strong>A plain assignment</Strong> like <C>doubled = count + count</C> is a statement that runs once, so the
            compiler refuses it. Write the expression where you use it instead:{" "}
            <C>p(f&quot;Doubled: {"{count + count}"}&quot;)</C>.
          </li>
          <li>
            <Strong>A misspelled name</Strong> is caught before anything runs, with the exact spot underlined.
          </li>
        </List>
      </Part>

      <Part id="check" kind="concept" title="Check yourself">
        <Quiz
          questions={[
            {
              question: "Which of these is a live value?",
              options: [
                { text: '`"Clicks"`' },
                { text: '`f"Clicks: {count}"`, where `count` comes from `state(0)`', correct: true },
                { text: "`button` (the element function)" },
              ],
              explanation: "It is computed from `count`, which is state, so it changes when `count` does. A plain string reads nothing, so it never changes.",
            },
            {
              question: "Why does `state(0)` return a setter instead of letting you write `count = count + 1`?",
              options: [
                { text: "Because Python doesn't allow reassigning variables" },
                { text: "Because the body runs once, so a reassignment would never tell the page to update", correct: true },
                { text: "Because setters are faster" },
              ],
              explanation: "Nothing re-runs to notice a reassignment. The setter both stores the new value and updates what shows it.",
            },
            {
              question: "In the counter, how many DOM writes does one click cause?",
              options: [{ text: "One" }, { text: "Two", correct: true }, { text: "Every element on the page" }],
              explanation: "There are two text nodes that read `count`, so two writes. The button and the container are never touched.",
            },
          ]}
        />
      </Part>

      <Part id="recap" kind="concept" title="Recap">
        <Recap
          points={[
            <>A <Strong>live value</Strong> is anything that can change: state, a changing prop, or a list row&apos;s item.</>,
            <>
              <C>value, set_value = state(initial)</C> declares state. Read the value in the view; change it only with the
              setter.
            </>,
            <>Anything computed from a live value is live. You never mark it or list its dependencies.</>,
            <>
              <C>spidderc explain</C> shows the live values in a file, and what each one writes.
            </>,
          ]}
        />
      </Part>
    </ChapterLayout>
  );
}

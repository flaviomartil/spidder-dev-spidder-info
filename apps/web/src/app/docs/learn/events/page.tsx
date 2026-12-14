import { CodeBlock } from "@/components/docs/CodeBlock";
import { LiveExample } from "@/components/docs/LiveExample";
import { A, C, Callout, H3, P, Step, Strong, Table } from "@/components/docs/prose";
import { ErrorTerminal } from "@/components/sections/ErrorTerminal";
import { ChapterLayout, Definition, Part, Recap, Timeline } from "@/components/learn/ChapterLayout";
import { Quiz } from "@/components/learn/Quiz";
import { WireMap } from "@/components/learn/WireMap";
import { readError, readLearnDemo } from "@/lib/demos";
import { lineOf } from "@/lib/highlight";
import { chapterHref, chapterIndex } from "@/lib/learn";
import { chapterMetadata } from "@/lib/metadata";

export const metadata = chapterMetadata("events");

/** 1-based numbers of every line containing `needle`. Throws if there are none, so a stale mark fails the build. */
function linesWith(code: string, needle: string): number[] {
  const lines = code
    .split("\n")
    .map((l, i) => (l.includes(needle) ? i + 1 : 0))
    .filter(Boolean);
  if (lines.length === 0) throw new Error(`linesWith: "${needle}" not found`);
  return lines;
}

export default async function Page() {
  const [events, clickValue, mutation, clickSetter] = await Promise.all([
    readLearnDemo("events"),
    readError("click_value"),
    readError("mutation"),
    readError("click_setter"),
  ]);

  return (
    <ChapterLayout
      slug="events"
      learn={[
        "attach a handler to any browser event with on_<event>=lambda: ...",
        "know what a handler's body can be: one call, several in order, or a choice",
        "update lists and dicts by building new values instead of changing them",
        "build a scoreboard with four buttons and two live values",
      ]}
    >
      <Part id="handler" kind="concept" title="What happens on a click">
        <P>
          A page that only shows values isn&apos;t much use. Something has to change them, and in a browser almost every
          change starts with an <Strong>event</Strong>: a click, a key press, typing in a box.
        </P>
        <Definition term="Event handler">
          A function the browser calls when an event happens on an element. In spidder you write it as a keyword argument
          named after the event: <C>on_click=lambda: set_count(count + 1)</C>.
        </Definition>
        <P>
          <C>lambda: ...</C> is Python&apos;s short way of writing a function with no name. Nothing inside it runs when the
          page is built. It runs later, each time the event happens. Here is what a click sets off:
        </P>
        <Timeline
          steps={[
            { label: "You click", body: <>The browser calls the button&apos;s handler.</> },
            { label: "The handler runs", body: <>It reads <C>count</C> as it is right now, adds 1 and calls <C>set_count</C> with the result.</> },
            { label: "The value changes", body: <><C>count</C> now holds the new number.</> },
            { label: "Its wires write", body: <>Each <A href={chapterHref("wires")}>wire</A> from <C>count</C> writes its one thing on the page. Nothing else runs.</> },
          ]}
        />
        <Callout kind="note" title="State is read when the handler runs">
          <C>count</C> inside a handler is not frozen at the value it had when the page was built. Every click reads the
          current value. That is why clicking &quot;+1&quot; five times gives 5, not 1.
        </Callout>
      </Part>

      <Part id="any-event" kind="concept" title="Any event, the same way">
        <P>
          The name after <C>on_</C> is the browser&apos;s own event name, so any event an element can fire works:
        </P>
        <Table
          head={["You write", "Runs when"]}
          rows={[
            [<C key="a">on_click=lambda: ...</C>, "the element is clicked"],
            [<C key="b">on_dblclick=lambda: ...</C>, "the element is double-clicked"],
            [<C key="c">on_input=lambda: ...</C>, "the text in an input changes"],
            [<C key="d">on_mouseenter=lambda: ...</C>, "the pointer moves onto the element"],
          ]}
        />
        <P>
          In the compiled JavaScript each one becomes a single line: <C>el.addEventListener(&quot;click&quot;, () =&gt;
          ...)</C>. <C>addEventListener</C> is the browser&apos;s way of saying &quot;call this function when this event
          happens&quot;, and <C>() =&gt; ...</C> is JavaScript&apos;s version of <C>lambda: ...</C>.
        </P>
        <Callout kind="note" title="Typing, ticking and forms">
          A few events carry a value: the text typed into an input, whether a box is ticked, the key pressed. Those
          handlers take one parameter, and they belong on form controls. They have a chapter of their own:{" "}
          <A href={chapterHref("forms")}>chapter {chapterIndex("forms") + 1}</A>. Until then, every handler here takes
          no parameters.
        </Callout>
      </Part>

      <Part id="rules" kind="concept" title="What a handler can do">
        <P>
          A <C>lambda</C> holds one Python expression, so a handler is one expression too. Three shapes cover what
          handlers need:
        </P>
        <Table
          head={["You write", "It means"]}
          rows={[
            [<C key="a">lambda: set_score(score + 1)</C>, "one call: to a setter, or to a callback prop"],
            [<C key="b">lambda: (set_score(0), set_muted(False))</C>, "several calls, in order"],
            [<C key="c">lambda: set_score(0) if score &gt; 9 else None</C>, <>a call only when the condition holds; <C key="d">else</C> can make a different call</>],
          ]}
        />
        <P>
          The tuple form is how you change two values at once. Its calls are applied together: the wires of both values
          write once, after the handler, not once per call. Callback props, which let a child component report back,
          come in <A href={chapterHref("children-callbacks")}>chapter {chapterIndex("children-callbacks") + 1}</A>.
        </P>
        <P>
          A click carries no value, so a click handler takes no parameters: write <C>lambda: ...</C>. Writing{" "}
          <C>lambda event: ...</C> on a click is a compile error, shown below.
        </P>
      </Part>

      <Part id="immutable" kind="concept" title="Build a new value, never change the old one">
        <P>
          This is the rule that surprises Python developers most. In ordinary Python you&apos;d add to a list with{" "}
          <C>todos.append(item)</C>. That changes the list <Strong>in place</Strong>: same list, new contents. Nothing
          calls a setter, so no wire ever hears about it, and the page would silently stay the same.
        </P>
        <P>
          spidder refuses to compile it rather than let that happen. Instead, build a <Strong>new</Strong> value from the
          old one and pass it to the setter:
        </P>
        <Table
          head={["To", "Write"]}
          rows={[
            ["add to a list", <C key="a">set_todos(todos + [item])</C>],
            ["remove from a list", <C key="b">set_todos([t for t in todos if t[&quot;id&quot;] != 3])</C>],
            ["reverse a list", <C key="c">set_todos(list(reversed(todos)))</C>],
            ["change one key of a dict", <C key="d">set_user({"{**user, \"name\": \"Ada\"}"})</C>],
            ["flip a True/False", <C key="e">set_open(not is_open)</C>],
            ["add to a number", <C key="f">set_score(score + 5)</C>],
          ]}
        />
        <P>
          <C>{"{**user, ...}"}</C> means &quot;a new dict with everything from <C>user</C>, then these keys on top&quot;.
          The old dict is untouched.
        </P>
        <H3>Arithmetic</H3>
        <P>
          A handler is one expression, so <C>score -= 1</C>, a statement, doesn&apos;t fit; pass the new value to the setter
          instead: <C>set_score(score - 1)</C>. Every Python operator works (<C>-</C>, <C>*</C>, <C>/</C>,{" "}
          <C>{"//"}</C>, <C>%</C>, <C>**</C>), with CPython&apos;s answers; the{" "}
          <A href={chapterHref("python")}>Everyday Python</A> chapter covers them.
        </P>
      </Part>

      <Part id="build" kind="build" title="Build a scoreboard">
        <P>Four buttons, two live values. The full file:</P>
        <CodeBlock
          lang="python"
          title="events.py"
          code={events.python}
          mark={linesWith(events.python, "on_click=")}
        />
        <Step n={1} title="Two values">
          <P>
            <C>score</C> starts at 0 and <C>muted</C> at <C>False</C>. Each is shown by one paragraph.
          </P>
        </Step>
        <Step n={2} title="Four handlers">
          <P>
            The marked lines are the handlers. Each calls one setter: &quot;+1&quot; and &quot;+5&quot; build a new score
            from the current one, &quot;Reset&quot; sets a fixed value, and &quot;Mute&quot; flips <C>muted</C>.
          </P>
        </Step>
        <Step n={3} title="Run it">
          <CodeBlock lang="bash" title="Terminal" code={`spidder dev events.py`} />
          <LiveExample src="/live/learn/events.js" exportName="Scoreboard" title="events.py, compiled and running" />
        </Step>
        <Step n={4} title="Check the wires">
          <P>
            Four buttons, but only two wires. Handlers aren&apos;t wires: they change values, they don&apos;t write the
            page. The buttons themselves never change, so they are built once and left alone.
          </P>
          <WireMap explain={events.explain} />
        </Step>
        <Step n={5} title="Read the compiled handlers">
          <CodeBlock
            lang="javascript"
            title="dist/events.js"
            code={events.compiled}
            mark={linesWith(events.compiled, "addEventListener(")}
          />
          <P>
            Each handler reads its value with <C>score.get()</C> at the moment of the click, and calls the setter. Line{" "}
            {lineOf(events.compiled, "set_muted(")} shows <C>not muted</C> turned into JavaScript&apos;s <C>!muted.get()</C>.
          </P>
        </Step>
      </Part>

      <Part id="mistakes" kind="concept" title="Mistakes you will make">
        <P>Each of these is caught when you compile, with the line and a hint:</P>
        <ErrorTerminal
          errors={[
            { id: "mutation", label: "Changing a list in place", file: "mutation.py", output: mutation },
            { id: "click_value", label: "A click handler with a parameter", file: "click_value.py", output: clickValue },
            { id: "click_setter", label: "A setter as a click handler", file: "click_setter.py", output: clickSetter },
          ]}
        />
      </Part>

      <Part id="check" kind="concept" title="Check yourself">
        <Quiz
          questions={[
            {
              question: "Why does spidder reject `todos.append(item)` in a handler?",
              options: [
                { text: "Lists aren't allowed as state" },
                { text: "It changes the list in place without calling a setter, so no wire would hear about it", correct: true },
                { text: "`append` is too slow" },
              ],
              explanation: "Only a setter tells the wires something changed. Build a new list instead: `set_todos(todos + [item])`.",
            },
            {
              question: "You click a `+1` button three times. What does `score` hold inside the handler on the third click?",
              options: [
                { text: "0, the value when the page was built" },
                { text: "2, the current value", correct: true },
                { text: "3" },
              ],
              explanation: "State is read when the handler runs, so the third click reads 2 and sets 3.",
            },
            {
              question: "How do you take 1 away from `score` in a click handler?",
              options: [
                { text: "`set_score(score - 1)`", correct: true },
                { text: "`score -= 1`" },
                { text: "`score = score - 1`" },
              ],
              explanation: "A lambda holds one expression, and state only changes through its setter. `score -= 1` and `score = score - 1` are statements, and wouldn't call the setter.",
            },
          ]}
        />
      </Part>

      <Part id="recap" kind="concept" title="Recap">
        <Recap
          points={[
            <>A handler is <C>on_&lt;event&gt;=lambda: setter(...)</C>, for any browser event.</>,
            <>Its body is one call, a tuple of calls, or a conditional. It reads state as it is at the moment it runs.</>,
            <>Never change a value in place: build a new list or dict and pass it to the setter.</>,
            <>Handlers aren&apos;t wires. A click changes a value; the value&apos;s wires write the page.</>,
          ]}
        />
      </Part>
    </ChapterLayout>
  );
}

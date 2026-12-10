import type { Metadata } from "next";
import { CodeBlock } from "@/components/docs/CodeBlock";
import { LiveExample } from "@/components/docs/LiveExample";
import { A, C, Callout, H3, List, P, Step, Strong, Table } from "@/components/docs/prose";
import { ErrorTerminal } from "@/components/sections/ErrorTerminal";
import { ChapterLayout, Definition, Part, Recap, Timeline } from "@/components/learn/ChapterLayout";
import { Quiz } from "@/components/learn/Quiz";
import { WireMap } from "@/components/learn/WireMap";
import { readError, readLearnDemo } from "@/lib/demos";
import { lineOf } from "@/lib/highlight";
import { chapterHref } from "@/lib/learn";

export const metadata: Metadata = { title: "Events · Learn" };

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
  const [events, handlerParam, twoSetters, mutation, subtract] = await Promise.all([
    readLearnDemo("events"),
    readError("handler_param"),
    readError("two_setters"),
    readError("mutation"),
    readError("subtract"),
  ]);

  return (
    <ChapterLayout
      slug="events"
      learn={[
        "attach a handler to any browser event with on_<event>=lambda: ...",
        "know the two rules a handler follows, and why",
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
          The name after <C>on_</C> is the browser&apos;s own event name. The compiler doesn&apos;t keep a list, so any
          event an element can fire works:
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
        <Callout kind="warning" title="Forms">
          <C>on_submit</C> compiles, but spidder can&apos;t stop the browser&apos;s default action yet, so submitting a{" "}
          <C>form</C> still reloads the page. Use a button with <C>on_click</C> for now.
        </Callout>
      </Part>

      <Part id="rules" kind="concept" title="The two rules of a handler">
        <P>A handler is deliberately small. Today it must follow two rules:</P>
        <List ordered>
          <li>
            <Strong>It takes no parameters.</Strong> Write <C>lambda: ...</C>, never <C>lambda event: ...</C>. The event
            object isn&apos;t passed in yet.
          </li>
          <li>
            <Strong>It calls exactly one state setter</Strong> (or one callback prop, which you&apos;ll meet in{" "}
            <A href={chapterHref("children-callbacks")}>chapter 10</A>).
          </li>
        </List>
        <P>
          The rules keep every change easy to follow: one handler, one value changed, and the compiler knows exactly which
          wires will be written. If you need two values to change together, keep them in one state value, for example a
          dict, and set that.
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
        <H3>Only + for arithmetic</H3>
        <P>
          Today <C>+</C> is the only arithmetic operator the compiler accepts. <C>score - 1</C> is an error, but adding a
          negative number works: <C>set_score(score + -1)</C>.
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
          <CodeBlock lang="bash" title="Terminal" code={`spidderc dev events.py`} />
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
            { id: "handler_param", label: "A handler with a parameter", file: "handler_param.py", output: handlerParam },
            { id: "two_setters", label: "Two setters in one handler", file: "two_setters.py", output: twoSetters },
            { id: "subtract", label: "Subtracting", file: "subtract.py", output: subtract },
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
              question: "How do you take 1 away from `score` today?",
              options: [
                { text: "`set_score(score - 1)`" },
                { text: "`set_score(score + -1)`", correct: true },
                { text: "`score -= 1`" },
              ],
              explanation: "Only `+` is supported for now, so add a negative number. `score -= 1` is a statement, and a lambda can only hold an expression.",
            },
          ]}
        />
      </Part>

      <Part id="recap" kind="concept" title="Recap">
        <Recap
          points={[
            <>A handler is <C>on_&lt;event&gt;=lambda: setter(...)</C>, for any browser event.</>,
            <>It takes no parameters and calls one setter. It reads state as it is at the moment it runs.</>,
            <>Never change a value in place: build a new list or dict and pass it to the setter.</>,
            <>Handlers aren&apos;t wires. A click changes a value; the value&apos;s wires write the page.</>,
          ]}
        />
      </Part>
    </ChapterLayout>
  );
}

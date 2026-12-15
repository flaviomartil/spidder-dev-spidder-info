import { CodeBlock } from "@/components/docs/CodeBlock";
import { LiveExample } from "@/components/docs/LiveExample";
import { A, C, H3, List, P, Step, Strong, Table } from "@/components/docs/prose";
import { ChapterLayout, Definition, Part, Recap } from "@/components/learn/ChapterLayout";
import { Quiz } from "@/components/learn/Quiz";
import { WireMap } from "@/components/learn/WireMap";
import { ErrorTerminal } from "@/components/sections/ErrorTerminal";
import { readDemo, readError, readLearnDemo } from "@/lib/demos";
import { chapterHref } from "@/lib/learn";
import { chapterMetadata } from "@/lib/metadata";

export const metadata = chapterMetadata("python");

/** The text of one exported function in a compiled module. */
function exported(code: string, name: string): string {
  const start = code.indexOf(`export function ${name}(`);
  if (start === -1) throw new Error(`exported: ${name} not found`);
  return code.slice(start, code.indexOf("\n}\n", start) + 2);
}

export default async function Page() {
  const [invoice, pyrules, money, moneyJs, helperChange, helperArgs, stringMethod] = await Promise.all([
    readLearnDemo("invoice"),
    readLearnDemo("pyrules"),
    readDemo("spidder/learn/lib/money.py"),
    readDemo("public/live/learn/lib/money.js"),
    readError("helper_change"),
    readError("helper_args"),
    readError("string_method"),
  ]);

  return (
    <ChapterLayout
      slug="python"
      learn={[
        "use arithmetic, builtins, string methods, slices and format specs inside a component",
        "pull logic out into helper functions and constants, in the same file or another, with if, loops and try",
        "tuples, sets and records, and map, filter and isinstance",
        "why every result matches CPython, including the places JavaScript would get it wrong",
        "the few things still left out, and the one display difference",
      ]}
    >
      <Part id="rule" kind="concept" title="One rule: it behaves like CPython">
        <P>
          So far you have used a small part of Python: state, conditionals, comprehensions and <C>+</C>. This chapter opens
          up the everyday rest: <C>price * qty</C>, <C>enumerate</C>, <C>name.strip()</C>, <C>items[1:]</C>,{" "}
          <C>f&quot;{"{"}price:.2f{"}"}&quot;</C>, and helper functions at the top of a file.
        </P>
        <P>
          It all compiles to JavaScript, but it is held to one rule: <Strong>it gives the answer CPython gives</Strong>,
          errors included. That is harder than it sounds, because JavaScript disagrees with Python in quiet ways:
        </P>
        <Table
          head={["Python", "Plain JavaScript gives", "spidder gives"]}
          rows={[
            [<C key="a">-7 // 2</C>, <C key="b">-3</C>, <C key="c">-4</C>],
            [<C key="a">-7 % 3</C>, <C key="b">-1</C>, <C key="c">2</C>],
            [<C key="a">round(0.125, 2)</C>, <C key="b">0.13</C>, <><C key="c">0.12</C> (ties go to the even digit)</>],
            [<C key="a">&quot;a b &quot;.split()</C>, <C key="b">[&apos;a&apos;, &apos;b&apos;, &apos;&apos;]</C>, <C key="c">[&apos;a&apos;, &apos;b&apos;]</C>],
            [<C key="a">1 / 0</C>, <C key="b">Infinity</C>, <>raises <C key="c">ZeroDivisionError</C></>],
          ]}
        />
        <P>
          Each operation is a small runtime function written to match CPython, and the match is checked against CPython
          itself: a script asks CPython for the answer to 217 cases, with the awkward inputs (negative numbers, ties, empty
          lists, out-of-range slices, wrong types), and the runtime must give the same answer. Today{" "}
          <Strong>434 of 434</Strong> answers match, in both the development and the minified release runtime. A second
          check runs 168 calls of whole helper functions, loops and errors included, in CPython and compiled: all agree.
        </P>
        <Definition term="CPython">
          The standard Python, the one <C>python3</C> runs. &quot;Matches CPython&quot; means the same value, or the same
          exception, for the same input.
        </Definition>
        <P>Try it: change <C>n</C> and compare each line with what Python prints.</P>
        <CodeBlock lang="python" title="pyrules.py" code={pyrules.python} />
        <LiveExample src="/live/learn/pyrules.js" exportName="PyRules" title="pyrules.py, compiled and running" />
      </Part>

      <Part id="whats-in" kind="concept" title="What you can use">
        <Table
          head={["Kind", "Supported"]}
          rows={[
            ["Arithmetic", <><C key="a">-</C> <C key="b">*</C> <C key="c">/</C> <C key="d">{"//"}</C> <C key="e">%</C> <C key="f">**</C>, unary <C key="g">-</C> and <C key="h">+</C>; <C key="i">*</C> repeats strings and lists</>],
            ["Builtins", <><C key="a">range</C> <C key="b">enumerate</C> <C key="c">zip</C> <C key="d">min</C> <C key="e">max</C> <C key="f">sum</C> <C key="g">abs</C> <C key="h">round</C> <C key="i">str</C> <C key="j">int</C> <C key="k">float</C> <C key="l">bool</C> <C key="m">any</C> <C key="n">all</C> <C key="o">len</C> <C key="p">list</C> <C key="q">reversed</C> <C key="r">sorted</C></>],
            ["String methods", <><C key="a">upper</C> <C key="b">lower</C> <C key="c">strip</C> <C key="d">lstrip</C> <C key="e">rstrip</C> <C key="f">capitalize</C> <C key="g">title</C> <C key="h">split</C> <C key="i">join</C> <C key="j">replace</C> <C key="k">startswith</C> <C key="l">endswith</C> <C key="m">find</C> <C key="n">zfill</C> <C key="o">isdigit</C></>],
            ["Dict methods", <><C key="a">get</C> <C key="b">keys</C> <C key="c">values</C> <C key="d">items</C></>],
            ["Indexing", <>slices <C key="a">xs[1:3]</C>, <C key="b">s[::-1]</C>; positions and keys known only at run time, <C key="c">xs[i]</C>, <C key="d">d[key]</C></>],
            ["Loops", <>unpacking: <C key="a">for i, todo in enumerate(todos)</C>, <C key="b">for k, v in d.items()</C>, <C key="c">for a, b in zip(xs, ys)</C></>],
            ["f-strings", <>format specs <C key="a">{"{"}x:.2f{"}"}</C> <C key="b">{"{"}n:05d{"}"}</C> <C key="c">{"{"}x:,{"}"}</C> <C key="d">{"{"}s:&gt;10{"}"}</C> <C key="e">{"{"}x:.1%{"}"}</C> <C key="f">{"{"}x:.3e{"}"}</C>, and <C key="g">{"{"}x!r{"}"}</C></>],
            ["Functions as arguments", <><C key="a">map(str, xs)</C>, <C key="b">map(str.upper, words)</C>, <C key="c">filter(lambda x: x &gt; 0, xs)</C>, <C key="d">filter(None, xs)</C>; they give lists</>],
            ["Types", <><C key="a">isinstance(x, int)</C>, <C key="b">isinstance(x, (list, dict))</C></>],
            ["Tuples", <><C key="a">(x, y)</C>, <C key="b">(item,)</C>, <C key="c">return low, high</C>, <C key="d">tuple(xs)</C>; <C key="e">enumerate</C>, <C key="f">zip</C> and <C key="g">.items()</C> give them</>],
            ["Sets", <><C key="a">{"{1, 2}"}</C>, <C key="b">set(xs)</C>, <C key="c">{"{t for t in tags}"}</C>, <C key="d">in</C>, <C key="e">|</C> <C key="f">&amp;</C> <C key="g">-</C> <C key="h">^</C>, and the set methods</>],
            ["Records", <><C key="a">@dataclass</C> classes of fields: <C key="b">todo.text</C>, <C key="c">replace(todo, done=True)</C>, <C key="d">asdict(todo)</C></>],
            ["Top of a file", "constants and helper functions, importable from other files"],
          ]}
        />
        <P>
          Anything else is still rejected at build time, with a line number. An unsupported method lists the ones that
          are supported, so you never have to guess.
        </P>
      </Part>

      <Part id="helpers" kind="concept" title="Helpers and constants">
        <P>
          A component body holds state, <C>fetch</C>, timers and its <C>return</C>. Logic that would clutter it can move
          to the top of the file:
        </P>
        <CodeBlock
          lang="python"
          code={`TAX = 0.2                         # a constant


def subtotal(items):              # a helper function
    return sum([item["price"] * item["qty"] for item in items])`}
        />
        <List>
          <li>
            <Strong>A constant</Strong> such as <C>TAX = 0.2</C> becomes a JavaScript <C>const</C>. It can only use what is
            defined above it, as in Python.
          </li>
          <li>
            <Strong>A helper</Strong> is a plain <C>def</C>, without <C>@component</C>, and its body is plain Python:{" "}
            <C>if</C>, <C>for</C>, <C>while</C>, <C>try</C>, several <C>return</C>s. It can build up a list, dict or set it
            made itself; one it was given can&apos;t change, since that may be a live value.
          </li>
          <li>
            <Strong>Calls are checked</Strong> like component calls: a missing, extra or unknown argument is a compile error
            at your line.
          </li>
          <li>
            <Strong>Live values flow through helpers.</Strong> <C>p(money(price))</C> updates when <C>price</C> changes. A
            helper can&apos;t read state itself, so what it depends on is exactly its arguments.
          </li>
        </List>
        <CodeBlock
          lang="python"
          code={`def grade(score):
    if score >= 90:
        return "A"
    elif score >= 50:
        return "pass"
    return "fail"


def tally(words):
    counts = {}                      # made here, so it can change
    for word in words:
        counts[word] = counts.get(word, 0) + 1
    return counts`}
        />
        <Definition term="Helper function">
          A plain <C>def</C> at the top of a file that computes a value from its arguments. It compiles to a JavaScript
          function, and can be imported from other files.
        </Definition>
        <H3>From another file</H3>
        <P>
          Helpers and constants import like components (<A href={chapterHref("files")}>splitting an app into files</A>{" "}
          covers imports in depth). A file can hold only helpers:
        </P>
        <CodeBlock lang="python" title="lib/money.py" code={money} />
        <P>It compiles to a function you can read:</P>
        <CodeBlock lang="javascript" title="lib/money.js (compiled)" code={exported(moneyJs, "money")} />
        <P>
          <C>round</C> and the format spec are runtime functions, <C>pyRound</C> and <C>pyFormat</C>, so{" "}
          <C>money(0.125)</C> gives <C>$0.12</C> as CPython does, not <C>$0.13</C>.
        </P>
      </Part>

      <Part id="build" kind="build" title="Build an invoice">
        <Step n={1} title="Write it">
          <CodeBlock lang="python" title="invoice.py" code={invoice.python} />
          <List>
            <li>
              <C>initials</C> uses <C>split</C>, indexing, <C>upper</C> and <C>join</C>; <C>customer.title()</C> capitalises
              the name.
            </li>
            <li>
              <C>enumerate(items, 1)</C> numbers the rows from 1, and the loop unpacks <C>i, item</C>.
            </li>
            <li>
              <C>{"{"}item[&apos;name&apos;]:&lt;8{"}"}</C> pads the name to eight characters, and{" "}
              <C>{"{"}...:&gt;10{"}"}</C> right-aligns the totals.
            </li>
            <li>
              <C>change_qty</C> returns a new list with one quantity changed, never below zero thanks to <C>max</C>. The
              buttons pass <C>-1</C> or <C>1</C>.
            </li>
            <li>
              The totals call the <C>subtotal</C> helper. The next chapter shows another way: naming{" "}
              <C>total = subtotal(items)</C> in the component, as a <A href={chapterHref("computed")}>computed value</A>.
            </li>
          </List>
        </Step>
        <Step n={2} title="Run it">
          <P>Change the quantities: the line, the subtotal, the tax and the total follow.</P>
          <LiveExample src="/live/learn/invoice.js" exportName="Invoice" title="invoice.py, compiled and running" />
        </Step>
        <Step n={3} title="Read its wires">
          <WireMap explain={invoice.explain} />
          <P>
            The row item is unpacked into two names, so the report shows it as <C>i, item</C>. The totals read{" "}
            <C>items</C> through the helper&apos;s argument, so they have wires from <C>items</C>.
          </P>
        </Step>
      </Part>

      <Part id="floats" kind="concept" title="The one difference: whole floats">
        <P>
          JavaScript has a single number type, so spidder can&apos;t tell <C>4.0</C> from <C>4</C>. The value is always
          right; only how a whole-valued float is <Strong>displayed</Strong> differs:
        </P>
        <Table
          head={["Python", "CPython shows", "spidder shows"]}
          rows={[
            [<C key="a">str(8 / 2)</C>, <C key="b">&apos;4.0&apos;</C>, <C key="c">&apos;4&apos;</C>],
            [<C key="a">str(float(&quot;2&quot;))</C>, <C key="b">&apos;2.0&apos;</C>, <C key="c">&apos;2&apos;</C>],
          ]}
        />
        <P>
          When the decimal point matters, format it: <C>f&quot;{"{"}x:.1f{"}"}&quot;</C> gives <C>&apos;4.0&apos;</C> in
          both. Integers beyond 2<sup>53</sup> lose precision, as in any JavaScript.
        </P>
      </Part>

      <Part id="mistakes" kind="build" title="Mistakes you will make">
        <div className="my-6">
          <ErrorTerminal
            errors={[
              { id: "helper_change", label: "Changing what a helper was given", file: "helper_change.py", output: helperChange },
              { id: "helper_args", label: "A helper's arguments", file: "helper_args.py", output: helperArgs },
              { id: "string_method", label: "An unsupported method", file: "string_method.py", output: stringMethod },
            ]}
          />
        </div>
        <List>
          <li>
            <Strong>Changing a list a helper was given.</Strong> Python would change the caller&apos;s list too, and it
            may be a live value. Change a copy: <C>mine = list(numbers)</C>, then <C>mine.append(...)</C>.
          </li>
          <li>
            <Strong>A method that isn&apos;t supported.</Strong> The error lists the ones that are. <C>map</C>,{" "}
            <C>str.format</C> and <C>%</C>-formatting aren&apos;t, yet.
          </li>
        </List>
      </Part>

      <Part id="check" kind="concept" title="Check yourself">
        <Quiz
          questions={[
            {
              question: "What does `-7 // 2` give in spidder?",
              options: [
                { text: "-3, as JavaScript's Math.trunc would" },
                { text: "-4, as CPython does: // rounds toward negative infinity", correct: true },
                { text: "-3.5" },
              ],
              explanation: "Every operation matches CPython. `//` is floor division, so -3.5 floors to -4.",
            },
            {
              question: "Which change can a helper make?",
              options: [
                { text: "Append to a list it was given as an argument" },
                { text: "Append to a list it made itself, such as `rows = []`", correct: true },
                { text: "Neither: helpers can only return a value" },
              ],
              explanation: "A helper is plain Python and can build up a list, dict or set it made. A list it was given may be a live value, so changing it is a compile error that says to change a copy.",
            },
            {
              question: "`p(money(price))`. Does the text update when price changes?",
              options: [
                { text: "No, helpers run once" },
                { text: "Yes: the helper's argument reads price, so the text has a wire from price", correct: true },
              ],
              explanation: "A helper can't read state itself, so its result depends exactly on its arguments, and the compiler wires those.",
            },
          ]}
        />
      </Part>

      <Part id="recap" kind="concept" title="Recap">
        <Recap
          points={[
            <>Arithmetic, common builtins, string and dict methods, slices, unpacking and format specs all compile.</>,
            <>Every answer matches CPython: 434 of 434 in the oracle, and 168 helper calls, errors included.</>,
            <>Constants and helpers live at the top of a file, and import from other files. A helper is plain Python. Calls to them are checked.</>,
            <>Tuples, sets and <C>@dataclass</C> records work as Python&apos;s do.</>,
            <>Whole floats display without <C>.0</C>; format them when it matters.</>,
          ]}
        />
      </Part>
    </ChapterLayout>
  );
}

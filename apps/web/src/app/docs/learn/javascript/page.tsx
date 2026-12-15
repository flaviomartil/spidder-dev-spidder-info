import { CodeBlock } from "@/components/docs/CodeBlock";
import { LiveExample } from "@/components/docs/LiveExample";
import { A, C, Callout, List, P, Step, Strong, Table } from "@/components/docs/prose";
import { ChapterLayout, Definition, Part, Recap } from "@/components/learn/ChapterLayout";
import { Quiz } from "@/components/learn/Quiz";
import { WireMap } from "@/components/learn/WireMap";
import { ErrorTerminal } from "@/components/sections/ErrorTerminal";
import { readDemo, readError, readLearnDemo } from "@/lib/demos";
import { chapterMetadata } from "@/lib/metadata";

export const metadata = chapterMetadata("javascript");

/** The lines of a compiled module that import JavaScript and give it an element. */
function jsLines(code: string): string {
  return code
    .split("\n")
    .filter((line) => (line.startsWith("import {") && line.includes("./js/")) || line.includes("__rt.use("))
    .map((line) => line.trim())
    .join("\n");
}

export default async function Page() {
  const [chart, chartJs, clipboardJs, jsPackage] = await Promise.all([
    readLearnDemo("chart"),
    readDemo("spidder/learn/js/chart.js"),
    readDemo("spidder/learn/js/clipboard.js"),
    readError("js_package"),
  ]);

  return (
    <ChapterLayout
      slug="javascript"
      learn={[
        "why a Python frontend calls JavaScript at all, and when you need to",
        "declare a JavaScript function with @js, and call it like a helper",
        "give an element to JavaScript with use=, and let it clean up",
        "let JavaScript set state when its answer is ready",
      ]}
    >
      <Part id="why" kind="concept" title="Why JavaScript, in a Python frontend">
        <P>
          You have written every app in this course in Python, and most apps need nothing else. But a browser runs only
          JavaScript: spidder works by compiling your Python into it. So everything that already exists as JavaScript, and
          nowhere else, is out of reach without a way to call it: charts (Chart.js, D3), maps (Leaflet), payment forms
          (Stripe), editors, and browser features spidder does not wrap yet, such as the clipboard.
        </P>
        <P>
          <C>@js</C> is that way. Python has the same arrangement: numpy is fast because it calls C. You keep writing the
          app in Python, and reach for JavaScript only where a library lives.
        </P>
      </Part>

      <Part id="declare" kind="concept" title="Declaring a JavaScript function">
        <CodeBlock
          lang="python"
          code={`from spidder import js


@js("./js/chart.js", name="drawBars")
def draw_bars(element, values: list): ...`}
        />
        <List>
          <li>
            <C>&quot;./js/chart.js&quot;</C> is a JavaScript file beside this Python file. A URL works too, such as a
            library from a CDN. <C>name=</C> is the function&apos;s name in JavaScript, when it differs.
          </li>
          <li>
            The body stays <C>...</C>: the code is in JavaScript. The compiler uses the parameters to check every call,
            and writes an <C>import</C>.
          </li>
          <li>
            Call it anywhere a helper goes: in the view, in a handler, in <C>on_mount</C>.
          </li>
        </List>
        <Definition term="@js function">
          A JavaScript function declared in Python, so spidder can check calls to it and import it. Its code lives in a
          JavaScript file or at a URL.
        </Definition>
      </Part>

      <Part id="use" kind="concept" title="Giving JavaScript an element: use=">
        <P>
          A chart, a map or a card field draws into an element of the page. <C>use=</C> hands one over, once it is on the
          page:
        </P>
        <CodeBlock lang="python" code={`div(use=lambda el: draw_bars(el, values), className="h-32")`} />
        <P>
          It reads <C>values</C>, so when <C>values</C> changes, it runs again. Before it does, spidder calls the
          function the JavaScript returned, if it returned one, so the old chart is taken down before the new one is
          drawn. It is called again when the element leaves the page. Here is all the JavaScript:
        </P>
        <CodeBlock lang="javascript" title="js/chart.js" code={chartJs} />
        <Definition term="Clean-up function">
          What a <C>use=</C> function returns: called before it runs again and when its element leaves, so nothing it
          made is left behind.
        </Definition>
      </Part>

      <Part id="build" kind="build" title="Build a chart">
        <Step n={1} title="Write it">
          <CodeBlock lang="python" title="chart.py" code={chart.python} />
          <List>
            <li>
              <C>draw_bars</C> draws the bars into the <C>div</C> it is given.
            </li>
            <li>
              The buttons change <C>values</C>; <C>use=</C> redraws.
            </li>
            <li>
              <C>copy_text</C> gets the numbers and the setter <C>set_status</C>. The clipboard answers later, and the
              JavaScript calls the setter when it does.
            </li>
          </List>
        </Step>
        <Step n={2} title="Run it">
          <P>Add and remove bars. Each change draws one chart; the last one is gone first.</P>
          <LiveExample src="/live/learn/chart.js" exportName="Chart" title="chart.py, compiled and running" />
        </Step>
        <Step n={3} title="Read its wires">
          <WireMap explain={chart.explain} />
          <P>
            <C>values</C> has a wire to the JavaScript <C>use=</C> gives the <C>div</C>: that is the redraw.
          </P>
        </Step>
      </Part>

      <Part id="setter" kind="concept" title="JavaScript sets state">
        <P>
          Browser features and libraries often answer later: the clipboard, the location, a payment. Pass a setter in,
          and the JavaScript calls it when the answer is ready:
        </P>
        <CodeBlock lang="javascript" title="js/clipboard.js" code={clipboardJs} />
        <P>
          The setter is the one <C>state()</C> gave you, so the page updates as it would after a click. Some browsers
          ask before letting a page copy, and refuse when you decline: the message says which happened.
        </P>
      </Part>

      <Part id="compiled" kind="concept" title="What it compiles to">
        <P>The declaration becomes an import, and <C>use=</C> one call to the runtime:</P>
        <CodeBlock lang="javascript" title="chart.js (compiled, the lines for JavaScript)" code={jsLines(chart.compiled)} />
        <P>
          <C>spidder dev</C> serves <C>js/chart.js</C> beside the compiled file, and <C>spidder build</C> copies it,
          with the app&apos;s own files it imports.
        </P>
      </Part>

      <Part id="libraries" kind="concept" title="Libraries">
        <Table
          head={["The library", "What you write"]}
          rows={[
            ["Exports a function you can call", <>Nothing in JavaScript: <C key="a">@js</C> with its CDN URL, such as canvas-confetti&apos;s <C key="b">https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.3/+esm</C> with <C key="c">name=&quot;default&quot;</C>.</>],
            ["Needs setting up, such as new Chart(...)", <>A few lines of JavaScript that wrap it in a function, as <C key="a">js/chart.js</C> wraps the SVG. The <A key="b" href="/docs/javascript#wrapping">Calling JavaScript</A> docs show one for Chart.js.</>],
            [<>Comes from npm as a package name</>, <>A bare name such as <C key="a">&quot;chart.js&quot;</C> needs a bundler, which spidder does not have: use the package&apos;s CDN URL.</>],
          ]}
        />
        <Callout kind="note" title="Still no JavaScript you write, mostly">
          The promise is no JavaScript <em>you</em> write. With <C>@js</C> you choose to write a little, where a library
          lives. Everything else in the app stays Python.
        </Callout>
      </Part>

      <Part id="mistakes" kind="build" title="Mistakes you will make">
        <div className="my-6">
          <ErrorTerminal errors={[{ id: "js_package", label: "A package name", file: "js_package.py", output: jsPackage }]} />
        </div>
        <List>
          <li>
            <Strong>A package name.</Strong> Use a file beside the Python file, or a URL.
          </li>
          <li>
            <Strong>Forgetting the clean-up.</Strong> A <C>use=</C> function that draws and returns nothing leaves its
            last drawing in place: each change adds another. Return a function that takes it down.
          </li>
        </List>
      </Part>

      <Part id="check" kind="concept" title="Check yourself">
        <Quiz
          questions={[
            {
              question: "`div(use=lambda el: draw_bars(el, values))`. When does draw_bars run?",
              options: [
                { text: "Once, when the page loads" },
                { text: "Once the div is on the page, and again whenever values changes", correct: true },
                { text: "On every click anywhere on the page" },
              ],
              explanation: "use= runs once the element is on the page, and again when what it reads changes, after the clean-up.",
            },
            {
              question: "How does JavaScript put an answer that arrives later on the page?",
              options: [
                { text: "It returns a Promise to the view" },
                { text: "It calls a setter it was given, such as set_status", correct: true },
                { text: "It writes to the DOM itself" },
              ],
              explanation: "A setter can be passed to a JavaScript function, and calling it updates the page like any state change.",
            },
          ]}
        />
      </Part>

      <Part id="recap" kind="concept" title="Recap">
        <Recap
          points={[
            <>A browser runs only JavaScript; <C>@js</C> reaches the libraries that exist only there.</>,
            <><C>@js</C> declares a function, checked like a helper and imported by the compiled code.</>,
            <><C>use=</C> gives JavaScript an element, again when what it reads changes, with a clean-up first.</>,
            <>Pass a setter, and JavaScript can set state when its answer is ready.</>,
          ]}
        />
      </Part>
    </ChapterLayout>
  );
}

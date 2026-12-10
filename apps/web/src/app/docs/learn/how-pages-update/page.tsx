import type { Metadata } from "next";
import { CodeBlock } from "@/components/docs/CodeBlock";
import { A, C, Callout, List, P, Strong, Table } from "@/components/docs/prose";
import { ChapterLayout, Definition, Part, Recap, Timeline } from "@/components/learn/ChapterLayout";
import { Quiz } from "@/components/learn/Quiz";
import { UpdateLab } from "@/components/learn/UpdateLab";
import { readLearnDemo } from "@/lib/demos";
import { chapterHref, chapterIndex } from "@/lib/learn";

export const metadata: Metadata = { title: "How a page updates · Learn" };

/** 1-based numbers of the lines that contain `needle`. */
function linesWith(code: string, needle: string): number[] {
  return code
    .split("\n")
    .map((line, i) => (line.includes(needle) ? i + 1 : 0))
    .filter(Boolean);
}

export default async function Page() {
  const counter = await readLearnDemo("counter");

  return (
    <ChapterLayout
      slug="how-pages-update"
      learn={[
        "see a web page the way the browser holds it: a tree of nodes, the DOM",
        "understand the one hard problem every UI framework solves: which nodes to change when data changes",
        "compare the three answers, rebuilding, the virtual DOM and surgical updates, by running them side by side",
        "read real spidder output and find the surgical updates in it",
      ]}
    >
      <Part id="dom" kind="concept" title="The page is a tree">
        <P>
          Before any framework, there is the browser. When it loads a page, it doesn&apos;t keep the HTML text around.
          It turns the HTML into <Strong>objects</Strong>, one per element and one per piece of text, linked into a tree.
          This small counter:
        </P>
        <CodeBlock
          lang="tsx"
          title="the counter, as HTML"
          code={`<div>
  <p>Clicks: 0</p>
  <p>Keep going.</p>
  <button>Click me</button>
</div>`}
        />
        <P>becomes a tree of seven nodes:</P>
        <CodeBlock
          lang="bash"
          title="the DOM"
          code={`div
├── p
│   └── "Clicks: 0"        (a text node)
├── p
│   └── "Keep going."      (a text node)
└── button
    └── "Click me"         (a text node)`}
        />
        <Definition term="DOM (Document Object Model)">
          The tree of objects the browser builds from a page. What you see on screen is drawn from it, so changing the
          page means changing these objects. Every element is a node, and so is every run of text inside one.
        </Definition>
        <P>
          JavaScript can reach into this tree and change it, and the browser redraws whatever changed. Four operations
          are enough to build and update any page:
        </P>
        <Table
          head={["Operation", "What it does"]}
          rows={[
            [<C key="a">document.createElement(&quot;p&quot;)</C>, "makes a new element node"],
            [<C key="b">parent.appendChild(child)</C>, "puts a node into the tree"],
            [<C key="c">textNode.data = &quot;Clicks: 1&quot;</C>, "changes the text of one text node"],
            [<C key="d">el.setAttribute(&quot;class&quot;, &quot;done&quot;)</C>, "changes one attribute of one element"],
          ]}
        />
        <P>
          Changing the DOM is the expensive part of updating a page. After a change the browser may have to work out
          styles and layout again, and redraw. Writing to one text node is cheap; replacing a whole section is not, and it
          also throws away anything the old nodes held: which field had focus, what someone had half typed, how far a
          list was scrolled.
        </P>
      </Part>

      <Part id="problem" kind="concept" title="The one hard problem">
        <P>
          Building a page once is easy: create the nodes and append them. The hard part comes after. Your data changes,
          the count goes from 0 to 1, and now something has to decide:
        </P>
        <Callout kind="note" title="The update problem">
          Which nodes of the DOM must change, and how do we change only those?
        </Callout>
        <P>
          Every UI framework is, at heart, an answer to that question. There are three main answers, and spidder uses the
          third. The rest of this course makes much more sense once you know all three.
        </P>
      </Part>

      <Part id="rebuild" kind="concept" title="Answer 1: rebuild everything">
        <P>
          The simplest answer is not to decide at all. When anything changes, run the code that produces the page again,
          throw away the old nodes and put in new ones. Setting <C>innerHTML</C> works this way, and so does
          Streamlit, which re-runs your whole script on every interaction.
        </P>
        <P>
          It is easy to understand and always correct. It is also slow for anything large, since one changed number
          rebuilds every node, and it loses state that lives in the DOM: a field you were typing in is replaced by a new,
          empty, unfocused one.
        </P>
      </Part>

      <Part id="virtual" kind="concept" title="Answer 2: the virtual DOM">
        <P>React made the second answer famous. Your component is a function that returns a description of the page:</P>
        <CodeBlock
          lang="tsx"
          title="Counter.jsx (React)"
          code={`function Counter() {
  const [count, setCount] = useState(0);
  return (
    <div>
      <p>Clicks: {count}</p>
      <p>{count < 5 ? "Keep going." : "That's plenty."}</p>
      <button onClick={() => setCount(count + 1)}>Click me</button>
    </div>
  );
}`}
        />
        <Definition term="Virtual DOM">
          A copy of the page made of plain JavaScript objects instead of real DOM nodes. A virtual-DOM framework builds a
          new one on every update, and uses it to work out what to change in the real DOM.
        </Definition>
        <P>When <C>count</C> changes, React does three things:</P>
        <Timeline
          steps={[
            { label: "Re-render", body: <>It calls <C>Counter()</C> again. The whole function runs, and returns a new virtual tree.</> },
            { label: "Diff", body: <>It walks the new tree and the previous one side by side, comparing node by node, to find what differs.</> },
            { label: "Patch", body: <>It applies only the differences to the real DOM: here, one text node.</> },
          ]}
        />
        <Definition term="Diffing">
          Comparing two trees to find the differences between them. It is how a virtual DOM avoids rebuilding the page: it
          finds the one changed node by checking all of them.
        </Definition>
        <P>
          This is a real improvement: the DOM is touched only where needed, and focus and typing survive. But look at the
          cost. To change one number, the whole component ran, a whole new tree was built, and every node was compared.
          That work grows with the size of the component, not with the size of the change.
        </P>
        <P>
          It also explains much of what React developers have to learn. Because components re-run, React needs{" "}
          <C>useMemo</C> and <C>React.memo</C> to skip work that didn&apos;t need repeating, dependency arrays to say
          when an effect should run again, and the rules of hooks so that state survives the re-runs. None of that is
          about your app. It is the price of re-running.
        </P>
      </Part>

      <Part id="surgical" kind="concept" title="Answer 3: surgical updates">
        <P>The third answer asks a different question. Instead of finding out what changed after the fact, it asks:</P>
        <Callout kind="note" title="The surgical question">
          Before anything runs, can we know which nodes each piece of data feeds?
        </Callout>
        <P>
          For the counter, yes: <C>count</C> appears in exactly two places, the text of the first paragraph and the text
          of the second. If that link is recorded when the page is built, then a change to <C>count</C> can go straight to
          those two text nodes. No re-run, no new tree, no comparing.
        </P>
        <Definition term="Surgical update">
          Changing only the DOM nodes that show a changed value, found from links made when the page was built, not by
          comparing trees. Also called fine-grained reactivity. Solid, Svelte 5 and Leptos work this way, and so does
          spidder.
        </Definition>
        <P>
          spidder gets those links from a <Strong>compiler</Strong>. Before your app reaches the browser, spidder reads
          your Python, finds every place each value is used, and writes JavaScript that builds the page once and links
          each value to its nodes. In this course those links are called <Strong>wires</Strong>; you will meet them
          properly in <A href={chapterHref("wires")}>chapter {chapterIndex("wires") + 1}</A>.
        </P>
      </Part>

      <Part id="lab" kind="build" title="Run all three side by side">
        <P>
          This is the counter, and a model of its DOM tree. Pick a strategy and click. Each step is carried out for real
          on the model, and the tree lights up to show which nodes are built, checked and written. Click until the count reaches 5 to see
          the message change.
        </P>
        <UpdateLab />
        <List>
          <li>
            <Strong>Rebuild</Strong> builds and writes all seven nodes for every click.
          </li>
          <li>
            <Strong>Virtual DOM</Strong> runs the component, builds seven objects and checks all seven, to write one (two
            when the message changes).
          </li>
          <li>
            <Strong>Surgical</Strong> runs nothing and checks nothing. It writes the two nodes that read <C>count</C>.
          </li>
        </List>
        <Callout kind="warning" title="An honest detail">
          spidder writes the message every click, even when it comes out the same, so it makes two writes where a virtual
          DOM makes one. That is a known gap in spidder today, and a cheap one: one text write, against running and
          comparing the whole component. The lab shows it as it really is.
        </Callout>
      </Part>

      <Part id="real" kind="build" title="Find it in real spidder output">
        <P>
          Here is the counter in spidder, and the JavaScript the compiler made from it. You don&apos;t need to read
          JavaScript to follow along: look for the four DOM operations from the start of this chapter.
        </P>
        <CodeBlock lang="python" title="counter.py" code={counter.python} />
        <CodeBlock lang="javascript" title="counter.js (compiled)" code={counter.compiled} mark={linesWith(counter.compiled, "__rt.effect(")} />
        <List>
          <li>
            <C>document.createElement</C> and <C>appendChild</C> build the tree, once. They are never called again.
          </li>
          <li>
            The two marked lines are the surgical updates. Each says: whenever <C>count</C> changes, set the{" "}
            <C>.data</C> of this one text node. Those are the two wires.
          </li>
          <li>
            The button&apos;s <C>addEventListener</C> line is the click. It sets <C>count</C>, and the two effects do the
            rest.
          </li>
        </List>
        <P>
          There is no function that re-renders the counter, because nothing ever needs to. That is the whole difference,
          and the rest of the course builds on it.
        </P>
      </Part>

      <Part id="tradeoffs" kind="concept" title="What each approach costs">
        <Table
          head={["", "Rebuild", "Virtual DOM", "Surgical (spidder)"]}
          rows={[
            ["Work per change grows with", "the whole page", "the component's size", "the number of places the value is shown"],
            ["Your code runs again on change", "all of it", "the whole component", "no"],
            ["Keeps focus and typing", "no", "yes", "yes"],
            ["Needs memo hooks and dependency lists", "no", "yes", "no"],
            ["What it asks of you", "nothing", "follow the rules of hooks", <>write code the compiler can read ahead of time</>],
          ]}
        />
        <P>
          The last row is spidder&apos;s price. To know ahead of time which nodes each value feeds, the compiler has to
          understand your code completely, so it accepts a clear subset of Python and rejects the rest with an error
          rather than guessing. You will see that rule again and again in this course: an <C>if</C> statement becomes an
          expression, a list is never changed in place, and so on. Each rule exists so the wiring can be worked out before
          the page runs.
        </P>
        <Callout kind="tip" title="Where the speed comes from">
          spidder&apos;s speed comes from skipping the virtual DOM, not from WebAssembly. WebAssembly can&apos;t touch the
          DOM directly; it goes through JavaScript either way. That is why spidder compiles to plain JavaScript.
        </Callout>
      </Part>

      <Part id="check" kind="concept" title="Check yourself">
        <Quiz
          questions={[
            {
              question: "What is the DOM?",
              options: [
                { text: "The HTML text of the page" },
                { text: "The tree of objects the browser builds from the page, which the screen is drawn from", correct: true },
                { text: "A copy of the page that React keeps in memory" },
              ],
              explanation: "The browser turns HTML into a tree of nodes. A copy made of plain JavaScript objects is a virtual DOM, which is something else.",
            },
            {
              question: "With a virtual DOM, what happens when one number changes?",
              options: [
                { text: "Only the node showing the number is touched, and nothing else runs" },
                { text: "The component runs again, a new tree is built, compared with the old one, and the differences are written", correct: true },
                { text: "The whole page is rebuilt from scratch" },
              ],
              explanation: "Re-render, diff, patch. Only the differences reach the real DOM, but the component and the comparison run every time.",
            },
            {
              question: "How does spidder know which nodes to update?",
              options: [
                { text: "It compares the old and new page" },
                { text: "The compiler recorded, before the app ran, which nodes each value feeds", correct: true },
                { text: "It updates every text node on the page" },
              ],
              explanation: "Those recorded links are the wires. A change follows its wires straight to the nodes, with nothing to compare.",
            },
            {
              question: "Why does spidder accept only a subset of Python?",
              options: [
                { text: "The browser can't run Python" },
                { text: "To work out every wire ahead of time, the compiler must fully understand the code", correct: true },
                { text: "To keep the compiler small" },
              ],
              explanation: "Surgical updates depend on knowing, before running, what each piece of the page reads. Code the compiler can't analyse is rejected rather than guessed at.",
            },
          ]}
        />
      </Part>

      <Part id="recap" kind="concept" title="Recap">
        <Recap
          points={[
            <>The browser holds a page as a tree of nodes, the <Strong>DOM</Strong>. Changing the page means changing nodes.</>,
            <>Every framework answers one question: when data changes, which nodes must change?</>,
            <>
              <Strong>Rebuild</Strong> redoes everything. A <Strong>virtual DOM</Strong> re-runs the component and diffs
              trees to find the changes. <Strong>Surgical</Strong> updates know the answer ahead of time.
            </>,
            <>spidder&apos;s compiler records which nodes each value feeds, so a change writes just those nodes, and nothing re-runs.</>,
          ]}
        />
      </Part>
    </ChapterLayout>
  );
}

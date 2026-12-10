import type { Metadata } from "next";
import { CodeBlock } from "@/components/docs/CodeBlock";
import { LiveExample } from "@/components/docs/LiveExample";
import { A, C, Callout, H3, List, P, Step, Strong, Table } from "@/components/docs/prose";
import { ChapterLayout, Definition, Part, Recap, Timeline } from "@/components/learn/ChapterLayout";
import { Quiz } from "@/components/learn/Quiz";
import { WireMap } from "@/components/learn/WireMap";
import { ErrorTerminal } from "@/components/sections/ErrorTerminal";
import { readError, readLearnDemo } from "@/lib/demos";
import { chapterHref, chapterIndex } from "@/lib/learn";

export const metadata: Metadata = { title: "Lists and keys · Learn" };

export default async function Page() {
  const [list, mutation, keyOutside] = await Promise.all([
    readLearnDemo("list"),
    readError("mutation"),
    readError("key_outside"),
  ]);

  return (
    <ChapterLayout
      slug="lists"
      learn={[
        "render one row per item with a list comprehension, and filter it with if",
        "learn what a key is, and how to choose a good one",
        "see what spidder does to the page when a list changes, and why it is so little",
        "change lists by building new ones, and build a shopping list that does all of this",
      ]}
    >
      <Part id="comprehension" kind="concept" title="A row per item">
        <P>
          Lists of things are everywhere: tasks, messages, search results. In spidder you render a list with a list
          comprehension, placed where a child goes:
        </P>
        <CodeBlock
          lang="python"
          code={`ul([li(t["text"], key=t["id"]) for t in todos])

# Only the rows you want, with the same if you'd write anywhere
ul([li(t["text"], key=t["id"]) for t in todos if not t["done"]])`}
        />
        <P>
          Each item in <C>todos</C> becomes one <C>li</C>. The <C>if</C> at the end keeps only the items you want. This is
          plain Python, so anything you know about comprehensions applies.
        </P>
        <P>
          <C>todos</C> here is state, a live value. The list on the page follows it: when you give <C>todos</C> a new
          value, rows are added, removed or moved to match. <C>spidderc explain</C> calls that wire{" "}
          <Strong>&quot;which rows the list in &lt;ul&gt; has&quot;</Strong>.
        </P>
        <H3>The row item is a live value</H3>
        <P>
          Inside the comprehension, <C>t</C> is the third source of live values from{" "}
          <A href={chapterHref("live-values")}>chapter {chapterIndex("live-values") + 1}</A>: the <Strong>item of a list row</Strong>. Each row has its own{" "}
          <C>t</C>, and anything computed from it is live. When an item changes but keeps its key, its row is kept and
          only that row&apos;s wires are written. Rows whose items didn&apos;t change are not touched. In <C>spidderc explain</C> these wires are marked{" "}
          <Strong>&quot;(in each row)&quot;</Strong>.
        </P>
      </Part>

      <Part id="keys" kind="concept" title="Keys: a row's identity">
        <P>
          When a list changes, spidder has to work out which new item belongs to which existing row. Suppose your list
          was <C>[Apples, Bread, Coffee]</C> and is now <C>[Bread, Coffee]</C>. Was Apples removed, or did every row
          change its text? Without help, there is no way to tell.
        </P>
        <Definition term="Key">
          A value that identifies a list row. A row whose key is still in the new list is kept, even if it moved or its
          data changed. A row whose key is gone is removed. You give it with <C>key=</C> on the row element.
        </Definition>
        <H3>Choosing a key</H3>
        <List>
          <li>
            <Strong>Use something stable and unique</Strong>, such as an id from your data: <C>key=t[&quot;id&quot;]</C>.
            It must stay the same for the same item, and differ between items.
          </li>
          <li>
            <Strong>Never use the position in the list.</Strong> Positions shift when you add or remove an item, so the
            &quot;same&quot; row would get a different key and be rebuilt.
          </li>
          <li>
            <Strong>Without <C>key=</C>, rows are keyed by the item itself.</Strong> That is fine for a list of plain
            strings or numbers, like <C>[li(name) for name in names]</C>.
          </li>
          <li>
            <Strong>Duplicates still render</Strong>, but the runtime prints a warning in the browser console, because
            with an explicit key a duplicate is almost always a bug.
          </li>
        </List>
        <P>
          <C>key=</C> belongs on the element the comprehension produces, and nowhere else:
        </P>
        <div className="my-6">
          <ErrorTerminal errors={[{ id: "key_outside", label: "A key outside a list", file: "key_outside.py", output: keyOutside }]} />
        </div>
      </Part>

      <Part id="updates" kind="concept" title="What happens when the list changes">
        <P>When you set a new list, the runtime compares the new keys with the rows it has, in four steps:</P>
        <Timeline
          steps={[
            { label: "Match", body: <>Each new item is matched with the existing row that has the same key. That row is kept, and given its new item.</> },
            { label: "Remove", body: <>Rows whose keys are no longer in the list are taken off the page, and their wires stop.</> },
            { label: "Build", body: <>Rows are built only for keys that are new. Kept rows are never rebuilt.</> },
            {
              label: "Move as little as possible",
              body: (
                <>
                  Some kept rows may be in a new order. spidder finds the longest run of rows that are already in the
                  right order relative to each other, leaves them alone, and moves only the rest.
                </>
              ),
            },
          ]}
        />
        <P>
          The last step is worth a picture. If the rows were <C>A B C D E</C> and are now <C>A D B C E</C>, only{" "}
          <C>D</C> moved: <C>A B C E</C> are still in order. So one node is moved, not four. Finding that run is a
          well-known algorithm, the <em>longest increasing subsequence</em>; Vue 3 uses the same idea.
        </P>
        <P>Counted in a real browser on a list of 1,000 rows:</P>
        <Table
          head={["Change", "Nodes moved", "Elements created"]}
          rows={[
            ["Swap two rows", "2", "0"],
            ["Append one row", "1 inserted", "1"],
            ["Edit one row's text", "0", "0"],
            ["Move last row to front", "1", "0"],
            ["Reverse all", "999 (the minimum)", "0"],
          ]}
        />
      </Part>

      <Part id="values" kind="concept" title="Lists are values">
        <P>
          To change a list, build a new one and give it to the setter. Each common change has a one-line Python form:
        </P>
        <CodeBlock
          lang="python"
          code={`set_items(items + [new_item])                                   # add
set_items([i for i in items if i["id"] != gone["id"]])          # remove
set_items([{**i, "got": True} if i["id"] == item["id"] else i
           for i in items])                                     # update one
set_items(list(reversed(items)))                                # reorder`}
        />
        <P>
          The update line builds a new dict for the changed item with <C>{"{**i, \"got\": True}"}</C>, which copies{" "}
          <C>i</C> and overrides one field. The item keeps its <C>id</C>, so its row is kept, and only that row&apos;s wires are
          written. The other items are the very same dicts as before, so their rows aren&apos;t touched.
        </P>
        <Callout kind="warning" title="Never change a list in place">
          <C>items.append(x)</C> changes the list without calling the setter, so nothing would tell the page. The compiler
          rejects it, with the fix. You will see the message below.
        </Callout>
        <H3>Things computed from a list are live</H3>
        <P>
          <C>len(items)</C> is computed from a live value, so it is live: <C>h3(f&quot;Shopping list ({"{len(items)}"})&quot;)</C>{" "}
          keeps its count right. And because an empty list is false, the usual empty state reads naturally:
        </P>
        <CodeBlock lang="python" code={`p("Nothing left to buy.") if not items else ul([...])`} />
      </Part>

      <Part id="build" kind="build" title="Build a shopping list">
        <Step n={1} title="Write it">
          <CodeBlock lang="python" title="list.py" code={list.python} />
          <List>
            <li>
              Rows are keyed by <C>item[&quot;id&quot;]</C>.
            </li>
            <li>
              The heading shows <C>len(items)</C>, and an empty list shows a message instead of the <C>ul</C>.
            </li>
            <li>Every button builds a new list: add, reverse, filter out, or update one item.</li>
          </List>
        </Step>
        <Step n={2} title="Run it">
          <CodeBlock lang="bash" title="Terminal" code={`spidderc dev list.py`} />
        </Step>
        <Step n={3} title="Try it">
          <LiveExample src="/live/learn/list.js" exportName="Groceries" title="list.py, compiled and running" />
          <P>
            The counter in the corner counts text and attribute writes. Press &quot;Reverse&quot;: it goes up by one.
            That one is the heading, because it reads <C>len(items)</C> and <C>items</C> changed. The rows themselves are
            only moved, and none of their text is written. Press &quot;got it&quot; on one row and it goes up by three:
            the heading again, the button&apos;s new label, and the item&apos;s name. Other rows are not touched.
          </P>
          <P>
            Two of those writes put back the same words. spidder doesn&apos;t yet skip text that comes out unchanged (it
            already does for attributes), so a wire is written whenever the value it reads changes. &quot;Clear got&quot;
            removes rows; clear them all to see the empty message.
          </P>
        </Step>
        <Step n={4} title="Why is there a “New id” button?">
          <P>
            &quot;Add milk&quot; uses <C>next_id</C> as the new item&apos;s key. An event handler can call only one
            setter, so it can&apos;t add the item and move <C>next_id</C> on in the same click. The &quot;New id&quot;
            button does the second part. If you press &quot;Add milk&quot; twice without it, two rows share a key: both
            still show, and the runtime warns in the browser console.
          </P>
          <P>
            The compiler notices <C>next_id</C> too. It is state, but nothing on the page shows it:
          </P>
          <WireMap explain={list.explain} />
          <P>
            <C>next_id</C> is reported as <Strong>not on the page: only event handlers read it</Strong>. That is fine here;
            it exists only to make ids. If you expected to see a value and it says this, you know where to look.
          </P>
          <P>
            Also notice the qualifiers: the list&apos;s rows exist only <Strong>while &lt;ul&gt; shows</Strong>, and the
            row item&apos;s two wires are <Strong>in each row</Strong>.
          </P>
        </Step>
      </Part>

      <Part id="mistakes" kind="build" title="Mistakes you will make">
        <div className="my-6">
          <ErrorTerminal errors={[{ id: "mutation", label: "Changing a list in place", file: "mutation.py", output: mutation }]} />
        </div>
        <List>
          <li>
            <Strong>Changing a list in place</Strong> with <C>append</C>, <C>remove</C>, <C>sort</C> and the like is
            rejected. Build a new list and pass it to the setter.
          </li>
          <li>
            <Strong>A key that isn&apos;t stable</Strong> makes rows rebuild instead of move. Use an id that belongs to the
            item.
          </li>
          <li>
            <Strong>Putting <C>key=</C> on the wrong element</Strong> is rejected. It goes on the element the comprehension
            produces.
          </li>
        </List>
      </Part>

      <Part id="check" kind="concept" title="Check yourself">
        <Quiz
          questions={[
            {
              question: "A list keyed by id is reversed. What does spidder do to the rows?",
              options: [
                { text: "Removes them all and builds new ones" },
                { text: "Keeps every row and moves them into the new order", correct: true },
                { text: "Rewrites each row's text" },
              ],
              explanation: "Every key is still there, so every row is kept. Only their positions change, and the runtime moves as few as it can.",
            },
            {
              question: "Which is the best key for a list of tasks?",
              options: [
                { text: "The task's position in the list" },
                { text: "The task's id", correct: true },
                { text: "A random number made for each row" },
              ],
              explanation: "A key must stay the same for the same item. Positions shift when items are added or removed, and random numbers change every time.",
            },
            {
              question: "How do you add an item to a list held in state?",
              options: [
                { text: "`items.append(new)`" },
                { text: "`set_items(items + [new])`", correct: true },
                { text: "`items = items + [new]`" },
              ],
              explanation: "Build a new list and give it to the setter. `append` changes it in place and is rejected; a plain assignment is rejected too.",
            },
          ]}
        />
      </Part>

      <Part id="recap" kind="concept" title="Recap">
        <Recap
          points={[
            <>A list comprehension in child position renders a row per item; an <C>if</C> filters it.</>,
            <>
              A <Strong>key</Strong> identifies a row. Use a stable, unique id; without one, rows are keyed by the item.
            </>,
            <>When the list changes, kept rows stay, gone rows are removed, only new rows are built, and as few rows as possible move.</>,
            <>The row item is a live value: editing one item writes only that row&apos;s wires.</>,
            <>Lists are values: build a new one and pass it to the setter. Never change one in place.</>,
          ]}
        />
      </Part>
    </ChapterLayout>
  );
}

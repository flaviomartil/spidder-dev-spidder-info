import { CodeBlock } from "@/components/docs/CodeBlock";
import { A, C, Callout, List, P, Step, Strong, Table } from "@/components/docs/prose";
import { ChapterLayout, Definition, Part, Recap } from "@/components/learn/ChapterLayout";
import { Quiz } from "@/components/learn/Quiz";
import { readDemo } from "@/lib/demos";
import { chapterMetadata } from "@/lib/metadata";

export const metadata = chapterMetadata("testing");

/** One exported function of a compiled module. */
function compiledTest(code: string, name: string): string {
  const start = code.indexOf(`export async function ${name}(`);
  if (start === -1) throw new Error(`compiledTest: ${name} not found`);
  return code.slice(start, code.indexOf("\n}\n", start) + 2);
}

/** One test of a test file, from its `def` to the next blank line pair. */
function testSource(code: string, name: string): string {
  const start = code.indexOf(`def ${name}(`);
  if (start === -1) throw new Error(`testSource: ${name} not found`);
  const end = code.indexOf("\n\n\n", start);
  return code.slice(start, end === -1 ? undefined : end).trimEnd();
}

/** What `spidder test` printed, after the command that printed it. */
function terminal(command: string, output: string): string {
  return `$ ${command}\n${output.trimEnd()}`;
}

export default async function Page() {
  const out = (name: string) => readDemo(`public/live/learn/testing/${name}`);
  const [counterTest, todosTest, mistakes, counterRun, allRun, offByOne, tooMany, placeholder, noMock, compiled] =
    await Promise.all([
      readDemo("spidder/learn/testing/test_counter.py"),
      readDemo("spidder/learn/testing/test_todos.py"),
      readDemo("spidder/learn/testing/test_mistakes.py"),
      out("counter.txt"),
      out("all.txt"),
      out("off_by_one.txt"),
      out("too_many.txt"),
      out("placeholder.txt"),
      out("no_mock.txt"),
      out("test_counter.js"),
    ]);

  return (
    <ChapterLayout
      slug="testing"
      learn={[
        "why a test beats clicking through an app by hand, and where spidder runs one",
        "write a test: put a component on a page, act on it, assert what it shows",
        "find elements as a person does, and read what a failing test tells you",
        "test a component that talks to a server, with no server",
      ]}
    >
      <Part id="why" kind="concept" title="Why test">
        <P>
          You have checked every app in this course by clicking through it. That works once. But each change can break
          something you checked yesterday, and clicking through everything again after every change is slow, so it
          stops happening. A <Strong>test</Strong> does the clicking for you: in a fraction of a second, the same way
          every time.
        </P>
        <P>
          spidder tests are Python. <C>spidder test</C> compiles them, with the components they test, and runs them in
          a browser already on your machine (Chrome, Chromium, Edge or Firefox), with no window. So a test checks the
          JavaScript your users get, in a real browser, rather than an imitation of one.
        </P>
        <Definition term="Test">
          A function named <C>test_...</C> that puts a component on a page, acts on it as a person would, and asserts
          what the page shows. It passes if every <C>assert</C> holds.
        </Definition>
      </Part>

      <Part id="first" kind="concept" title="A first test">
        <P>
          Here is a test of the counter from <A href="/docs/learn/live-values">Live values and state</A>. It goes in a
          file named <C>test_counter.py</C>, beside <C>counter.py</C>:
        </P>
        <CodeBlock lang="python" title="test_counter.py" code={counterTest} />
        <List>
          <li>
            <C>render(Counter())</C> puts the component on a page of its own, and gives back the{" "}
            <Strong>screen</Strong>: the page, to look at.
          </li>
          <li>
            <C>screen.find(role=&quot;button&quot;, name=&quot;Click me&quot;)</C> finds the button the way a person
            would: a button that says Click me.
          </li>
          <li>
            <C>click(button)</C> clicks it, and waits for the page to update.
          </li>
          <li>
            <C>assert screen.has(text=&quot;Clicks: 2&quot;)</C> checks what the page shows now. In the second test,{" "}
            <C>for</C> clicks five times, as in any Python.
          </li>
        </List>
        <Definition term="Screen">
          What <C>render</C> gives back: the page a test put its component on. <C>find</C>, <C>find_all</C> and{" "}
          <C>has</C> look at it.
        </Definition>
      </Part>

      <Part id="run" kind="build" title="Run it">
        <Step n={1} title="Write the test">
          <P>
            Save the test above as <C>test_counter.py</C> beside <C>counter.py</C>. A test file is named{" "}
            <C>test_*.py</C> and imports <C>spidder.testing</C>; it imports what it tests as an app does.
          </P>
        </Step>
        <Step n={2} title="Run spidder test">
          <CodeBlock lang="bash" title="Terminal" code={terminal("spidder test", counterRun)} />
          <P>
            A dot is a test that passed. Each test ran in a page of its own, so the second started from zero, not from
            two.
          </P>
        </Step>
        <Step n={3} title="See one fail">
          <P>Expect the wrong thing on purpose: three clicks&apos; worth after two clicks.</P>
          <CodeBlock lang="python" title="test_mistakes.py" code={testSource(mistakes, "test_off_by_one")} />
          <CodeBlock lang="bash" title="Terminal" code={terminal("spidder test test_mistakes.py -k off_by_one", offByOne)} />
          <P>
            A failure names the test, the line, and what went wrong. <C>find</C> waited a second for{" "}
            <C>Clicks: 3</C> to appear, then said what the page does show: <C>Clicks: 2</C>. So here the test is
            wrong, not the app. When the app is wrong, the same message shows you what it did instead.
          </P>
        </Step>
      </Part>

      <Part id="finding" kind="concept" title="Finding elements as a person does">
        <P>
          A person doesn&apos;t see classes or tags. They see a button that says Save, a field labelled Email, a
          heading. Find elements the same way, and a test keeps passing when you restyle the page, and fails when a
          person couldn&apos;t find the button either.
        </P>
        <Table
          head={["Find", "Matches"]}
          rows={[
            [<C key="a">find(text=&quot;Save&quot;)</C>, "the element whose text is Save"],
            [<C key="a">find(role=&quot;button&quot;, name=&quot;Save&quot;)</C>, <>an element by its role, as a screen reader announces it: <C key="b">button</C>, <C key="c">link</C>, <C key="d">heading</C>, <C key="e">textbox</C>, <C key="f">listitem</C>...</>],
            [<C key="a">find(label=&quot;Email&quot;)</C>, "the field a label names"],
            [<C key="a">find(css=&quot;.total&quot;)</C>, "a CSS selector, when nothing a person sees fits"],
          ]}
        />
        <P>
          <C>find</C> wants <Strong>exactly one</Strong>. If it finds several, it fails, and lists them:
        </P>
        <CodeBlock lang="python" title="test_mistakes.py" code={testSource(mistakes, "test_too_many")} />
        <CodeBlock lang="bash" title="Terminal" code={terminal("spidder test test_mistakes.py -k too_many", tooMany)} />
        <P>
          Say which: <C>find(text=&quot;Keep going.&quot;)</C>. Or use <C>find_all</C>, which gives every match in
          page order.
        </P>
        <P>
          Finding by label checks something a person needs. The task list from <A href="/docs/learn/forms">Forms and
          input</A> has a field with a placeholder, and no label:
        </P>
        <CodeBlock lang="python" title="test_mistakes.py" code={testSource(mistakes, "test_placeholder")} />
        <CodeBlock lang="bash" title="Terminal" code={terminal("spidder test test_mistakes.py -k placeholder", placeholder)} />
        <P>
          A placeholder disappears as soon as someone types, and a screen reader doesn&apos;t announce it as the
          field&apos;s name. The test found a real gap: <C>input(aria_label=&quot;New task&quot;, ...)</C> fills it, and
          then <C>find(label=&quot;New task&quot;)</C> finds the field.
        </P>
      </Part>

      <Part id="waiting" kind="concept" title="No waiting in your tests">
        <P>
          A page doesn&apos;t change the instant you click: the click runs a handler, the handler sets state, the state
          writes the page. In many test setups you wait for that by hand, with a sleep or a <C>waitFor</C>,
          and a test that waits too little fails only sometimes.
        </P>
        <P>
          In spidder, every action waits for the page to update before the next line runs, and <C>find</C> waits up
          to a second for its element. Here is <C>test_counts_clicks</C>, compiled:
        </P>
        <CodeBlock lang="javascript" title="test_counter.js (compiled)" code={compiledTest(compiled, "test_counts_clicks")} />
        <P>
          The test became an <C>async</C> function, and every call that looks at the page or acts on it is{" "}
          <C>await</C>ed. <C>__t.at</C> marks where in the Python each step is, so a failure can name its line. You write none of
          this: the compiler knows which calls wait, so the Python reads straight down.
        </P>
      </Part>

      <Part id="server" kind="build" title="Test a component that talks to a server">
        <P>
          The todo list from <A href="/docs/learn/sending">Sending data</A> fetches its list, and posts and deletes
          todos. A test shouldn&apos;t need that server running, or depend on what is in it today.{" "}
          <C>mock_fetch</C> answers in its place.
        </P>
        <Step n={1} title="Write the tests">
          <CodeBlock lang="python" title="test_todos.py" code={todosTest} />
          <List>
            <li>
              <C>mock_fetch(&quot;/learn-api/todos&quot;, json=[PLANTS])</C> answers the app&apos;s fetch of that URL
              with that JSON. Set it up before <C>render</C>, which is when the app fetches.
            </li>
            <li>
              <Strong>The newest mock answers.</Strong> After a todo is added, the app fetches the list again; mocking
              the URL again sets what that second fetch gets.
            </li>
            <li>
              <C>method=&quot;POST&quot;</C> or <C>&quot;DELETE&quot;</C> answers those requests. The mock records each
              request it answered in <C>requests</C>, so a test can check what was sent.
            </li>
            <li>
              <C>status=500</C> answers as a server that failed, to check the app says so.
            </li>
          </List>
        </Step>
        <Step n={2} title="Run them all">
          <CodeBlock lang="bash" title="Terminal" code={terminal("spidder test", allRun)} />
          <P>Six tests in two files, every one in a real browser.</P>
        </Step>
        <Step n={3} title="Forget a mock">
          <P>Nothing a test does goes to a real server. A fetch that no mock answers fails the test, and names the line to add:</P>
          <CodeBlock lang="python" title="test_mistakes.py" code={testSource(mistakes, "test_no_mock")} />
          <CodeBlock lang="bash" title="Terminal" code={terminal("spidder test test_mistakes.py -k no_mock", noMock)} />
        </Step>
        <Definition term="Mock">
          A stand-in for something a test shouldn&apos;t use for real. <C>mock_fetch</C> stands in for the server: it
          answers what the app fetches, and records what it was sent.
        </Definition>
      </Part>

      <Part id="more" kind="concept" title="More a test can do">
        <Table
          head={["To test", "Write"]}
          rows={[
            ["Typing, choosing, ticking", <><C key="a">fill(field, &quot;Ada&quot;)</C>, <C key="b">choose(select, &quot;Large&quot;)</C>, <C key="c">check(box)</C>, <C key="d">press(field, &quot;Enter&quot;)</C>, <C key="e">submit(form)</C></>],
            ["An app with pages", <><C key="a">render(App(), url=&quot;/people/42&quot;)</C> opens it at that path, and <C key="b">screen.url</C> is where it is now</>],
            ["Files", <><C key="a">pick(screen.find(label=&quot;Photos&quot;), &quot;beach.jpg&quot;)</C> picks files, as a person would</>],
            ["Steps several tests share", "A function in the test file: it can find, act and assert too"],
          ]}
        />
        <P>
          The <A href="/docs/testing">Testing</A> docs cover every one, the options of <C>spidder test</C>, and running
          tests in CI.
        </P>
      </Part>

      <Part id="mistakes" kind="build" title="Mistakes you will make">
        <List>
          <li>
            <Strong>Finding by class.</Strong> <C>find(css=&quot;.btn-red&quot;)</C> breaks when the button turns blue.
            Find what a person sees.
          </li>
          <li>
            <Strong>Asserting with has() when you want a message.</Strong> <C>assert screen.has(text=&quot;Saved&quot;)</C>{" "}
            fails with <C>assert False</C>. <C>screen.find(text=&quot;Saved&quot;)</C> fails with what the page shows
            instead.
          </li>
          <li>
            <Strong>Mocking after the fetch.</Strong> The app fetches as <C>render</C> puts it on the page: set up the
            mock first.
          </li>
        </List>
        <Callout kind="note" title="No styles in a test">
          The test&apos;s page has no Tailwind CSS, so a class such as <C>hidden</C> doesn&apos;t hide anything there.
          Test what the app shows or leaves out, not how it looks.
        </Callout>
      </Part>

      <Part id="check" kind="concept" title="Check yourself">
        <Quiz
          questions={[
            {
              question: "A test clicks a button, and the next line checks the page. Does it need to wait first?",
              options: [
                { text: "Yes: sleep for a moment so the page can update" },
                { text: "No: click waits for the page to update before the next line runs", correct: true },
                { text: "Only in Firefox" },
              ],
              explanation: "Every action waits for the page, and find waits up to a second for its element.",
            },
            {
              question: "Why find a button by role and name rather than by its CSS class?",
              options: [
                { text: "It's faster" },
                { text: "The test keeps passing when the styling changes, and fails when a person couldn't find the button", correct: true },
                { text: "Classes aren't on the test page" },
              ],
              explanation: "Finding as a person does ties the test to what matters to them, not to how the page is built.",
            },
            {
              question: "A component fetches /api/todos, and the test has no mock_fetch for it. What happens?",
              options: [
                { text: "The test fetches from the real server" },
                { text: "The test fails, and says which mock_fetch to add", correct: true },
                { text: "The fetch waits forever" },
              ],
              explanation: "Nothing goes out from a test: a fetch no mock answers fails it, with the line to add.",
            },
          ]}
        />
      </Part>

      <Part id="recap" kind="concept" title="Recap">
        <Recap
          points={[
            <>A test is a Python function named <C key="a">test_...</C>; <C key="b">spidder test</C> runs it in a browser on your machine.</>,
            <><C key="a">render</C> puts a component on a page; <C key="b">find</C> finds what a person sees; actions act as a person does.</>,
            <>Every action waits for the page, so a test reads straight down, with no sleeps.</>,
            <>A failure names the line, and says what the page shows instead.</>,
            <><C key="a">mock_fetch</C> stands in for the server; a fetch it doesn&apos;t answer fails the test.</>,
          ]}
        />
      </Part>
    </ChapterLayout>
  );
}

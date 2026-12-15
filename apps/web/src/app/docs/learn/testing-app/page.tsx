import type { ReactNode } from "react";
import { CodeBlock } from "@/components/docs/CodeBlock";
import { A, C, Callout, List, P, Step, Strong, Table } from "@/components/docs/prose";
import { ChapterLayout, Definition, Part, Recap } from "@/components/learn/ChapterLayout";
import { Quiz } from "@/components/learn/Quiz";
import { readDemo } from "@/lib/demos";
import { lineOf } from "@/lib/highlight";
import { chapterHref, type ChapterSlug } from "@/lib/learn";
import { chapterMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";

export const metadata = chapterMetadata("testing-app");

/** One component's source, from its decorator to the next component. */
function componentSource(code: string, name: string): string {
  const start = code.indexOf(`@component\ndef ${name}(`);
  if (start === -1) throw new Error(`componentSource: ${name} not found`);
  const next = code.indexOf("\n\n\n@component", start + 1);
  return code.slice(start, next === -1 ? undefined : next).trimEnd();
}

/** One function of a test file, from its `def` to the next blank line pair. */
function testSource(code: string, name: string): string {
  const start = code.indexOf(`def ${name}(`);
  if (start === -1) throw new Error(`testSource: ${name} not found`);
  const end = code.indexOf("\n\n\n", start);
  return code.slice(start, end === -1 ? undefined : end).trimEnd();
}

/** A test file's imports and constants: everything before its first function. */
function header(code: string): string {
  return code.slice(0, code.indexOf("\ndef ")).trimEnd();
}

/** What `spidder test` printed, after the command that printed it. */
function terminal(command: string, output: string): string {
  return `$ ${command}\n${output.trimEnd()}`;
}

function Ch({ slug, children }: { slug: ChapterSlug; children: ReactNode }) {
  return <A href={chapterHref(slug)}>{children}</A>;
}

const workflow = `name: Tests

on:
  push:
    branches: [main]
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-python@v7
        with:
          python-version: "3.12"
      - run: pip install "spidder==${site.version}"
      - run: spidder test`;

export default async function Page() {
  const dir = "spidder/learn/testing-app";
  const out = (name: string) => readDemo(`public/live/learn/testing-app/${name}.txt`);
  const [habits, online, habitsTests, rowTests, onlineTests, mistakes, aList, ...runs] = await Promise.all([
    readDemo(`${dir}/habits.py`),
    readDemo(`${dir}/habits_online.py`),
    readDemo(`${dir}/test_habits.py`),
    readDemo(`${dir}/test_habit_row.py`),
    readDemo(`${dir}/test_habits_online.py`),
    readDemo(`${dir}/mistakes/test_mistakes.py`),
    readDemo(`${dir}/mistakes/test_a_list.py`),
    out("first"),
    out("done_buttons"),
    out("habits"),
    out("a_list"),
    out("row"),
    out("streak"),
    out("all"),
  ]);
  const [firstRun, doneButtons, habitsRun, aListRun, rowRun, streakRun, allRun] = runs;
  const row = componentSource(habits, "HabitRow");
  const cheer = componentSource(habits, "Cheer");
  const app = componentSource(habits, "Habits");

  return (
    <ChapterLayout
      slug="testing-app"
      learn={[
        "decide what to test in a whole app, and write it down as test names first",
        "test the habit tracker step by step: what it shows, clicks, lists, and what shows or hides",
        "give buttons names a person can tell apart, and see what a screen reader sees with --open",
        "test one component alone, timers with wait(), and a server with mock_fetch",
        "run the tests on every push, with GitHub Actions",
      ]}
    >
      <Part id="plan" kind="concept" title="Decide what to test">
        <P>
          <Ch slug="testing">Testing your components</Ch> showed what a test is. This chapter tests a whole app: the
          habit tracker from <Ch slug="project">Project: a habit tracker</Ch>. You will write fourteen tests, one at a
          time, fix something in the app that the tests find, and add a feature with a timer.
        </P>
        <P>
          Don&apos;t start with code. Use the app, and write down what a person does and what they should see then.
          Each line is a test:
        </P>
        <Table
          head={["A person...", "and then sees", "Test"]}
          rows={[
            ["opens the app", "today's three habits, and how many are done", <C key="a">test_shows_todays_habits</C>],
            ["marks a habit done", "its streak one higher, its button off, the summary updated", <C key="a">test_marking_a_habit_done_grows_its_streak</C>],
            ["clicks Show remaining", "only the habits not yet done", <C key="a">test_show_remaining_hides_what_is_done</C>],
            ["marks every habit done", "Everything is done. See you tomorrow.", <C key="a">test_says_when_everything_is_done</C>],
            ["clicks New day", "every habit open again, with its streak kept", <C key="a">test_a_new_day_opens_every_habit_and_keeps_streaks</C>],
          ]}
        />
        <P>
          Notice what isn&apos;t on the list. Nothing says &quot;<C>set_habits</C> is called&quot; or &quot;the span has
          the class <C>line-through</C>&quot;. Those are how the app works, and you can change them without a person
          noticing. A test checks what a person would notice, so it keeps passing when you change the inside, and
          fails when something they rely on breaks.
        </P>
        <Definition term="Behaviour">
          What an app does that a person can see: what it shows, and what changes when they click or type. Test
          behaviour, not the code that makes it.
        </Definition>
      </Part>

      <Part id="setup" kind="build" title="The first test">
        <Step n={1} title="Put the app and its tests side by side">
          <P>
            Make a folder with <C>habits.py</C> from the project chapter in it, and an empty <C>test_habits.py</C>{" "}
            beside it. A test file imports what it tests the way the app does: <C>from habits import Habits</C>.
          </P>
          <Callout kind="note" title="In a project made by spidder new">
            Components live in <C>components/</C> and tests in <C>tests/</C>, so the import is{" "}
            <C>from components.habits import Habits</C>. <C>spidder test</C>, run in the project&apos;s folder, finds
            every test file under it.
          </Callout>
        </Step>
        <Step n={2} title="Write what a person sees when they open it">
          <CodeBlock lang="python" title="test_habits.py" code={`from spidder.testing import render\n\nfrom habits import Habits\n\n\n${testSource(habitsTests, "test_shows_todays_habits")}`} />
          <List>
            <li>
              <C>role=&quot;heading&quot;</C> finds the panel&apos;s <C>h2</C>: that is what a heading is to a screen
              reader. It is the only heading, so <C>find</C> finds exactly one.
            </li>
            <li>
              <C>find(text=...)</C> matches the whole text of an element, with spaces tidied, so it checks the summary
              word for word. <C>.tag == &quot;p&quot;</C> is a way to use what <C>find</C> found; the find is the
              check.
            </li>
            <li>
              <C>find_all</C> gives every match, so <C>len</C> counts the rows.
            </li>
          </List>
        </Step>
        <Step n={3} title="Run it">
          <CodeBlock lang="bash" title="Terminal" code={terminal("spidder test", firstRun)} />
        </Step>
      </Part>

      <Part id="names" kind="build" title="Three buttons called Done">
        <P>The second line of the plan: mark a habit done. The obvious first try is to find the Done button.</P>
        <Step n={1} title="Find the button, and fail">
          <P>Try it in a file of its own, <C>test_mistakes.py</C>, beside the others:</P>
          <CodeBlock lang="python" title="test_mistakes.py" code={testSource(mistakes, "test_three_done_buttons")} />
          <CodeBlock lang="bash" title="Terminal" code={terminal("spidder test test_mistakes.py", doneButtons)} />
          <P>
            Every row has a button that says Done, so <C>find</C> found three, and doesn&apos;t guess which one you
            meant. The test is right to be confused, and a person who can&apos;t see the screen is confused in the
            same way.
          </P>
        </Step>
        <Step n={2} title="See what a screen reader sees">
          <P>
            Run <C>spidder test --open</C>. The tests run in your own browser this time, and a failing test&apos;s
            page stays on show under its error. Right-click a Done button and choose <Strong>Inspect</Strong>. In
            Chrome or Edge, open the <Strong>Accessibility</Strong> tab beside Styles; in Firefox, the{" "}
            <Strong>Accessibility</Strong> panel. It shows the button&apos;s role, <C>button</C>, and its name,{" "}
            <C>Done</C>. That name is what a screen reader says aloud, and what <C>find(name=...)</C> matches. Three
            buttons all read &quot;Done, button&quot;.
          </P>
        </Step>
        <Step n={3} title="Give each button its own name">
          <CodeBlock lang="python" title="habits.py (HabitRow)" code={row} mark={[lineOf(row, "aria_label=")]} />
          <P>
            <C>aria_label</C> sets the name a screen reader reads, and leaves what the button shows alone: it still
            says Done. Now each is named for its habit: &quot;Mark Read 10 pages done&quot;. Reload the{" "}
            <C>--open</C> page and inspect a Done button again to see its new name. Then delete{" "}
            <C>test_mistakes.py</C>: the next step does it properly.
          </P>
        </Step>
        <Step n={4} title="Mark a habit done">
          <P>
            Several tests will mark habits done, so make it a step of its own. A function in a test file can find
            and act like a test can. Import what it uses:{" "}
            <C>from spidder.testing import Screen, click, render</C>.
          </P>
          <CodeBlock
            lang="python"
            title="test_habits.py"
            code={`${testSource(habitsTests, "mark_done")}\n\n\n${testSource(habitsTests, "test_marking_a_habit_done_grows_its_streak")}`}
          />
          <P>
            The last line reads <C>disabled</C> from the button: once a habit is done, its button is off. An element
            also has <C>text</C>, <C>value</C>, <C>checked</C>, <C>focused</C>, <C>visible</C> and more; the{" "}
            <A href="/docs/testing">Testing docs</A> list them all.
          </P>
        </Step>
      </Part>

      <Part id="behaviour" kind="build" title="Lists, and what shows or hides">
        <P>The rest of the plan, one test each.</P>
        <Step n={1} title="A filtered list">
          <CodeBlock lang="python" title="test_habits.py" code={testSource(habitsTests, "test_show_remaining_hides_what_is_done")} />
          <P>
            Count the rows, then check the one that should be gone isn&apos;t there: <C>has</C> answers at once,{" "}
            <C>True</C> or <C>False</C>, so <C>assert not screen.has(...)</C> checks that something is absent.
            Clicking back checks the filter works both ways.
          </P>
        </Step>
        <Step n={2} title="A message that appears">
          <CodeBlock lang="python" title="test_habits.py" code={testSource(habitsTests, "test_says_when_everything_is_done")} />
          <P>
            Check it is absent first. Otherwise the test would pass even if the message showed all the time.
          </P>
        </Step>
        <Step n={3} title="Several steps, then what they add up to">
          <CodeBlock lang="python" title="test_habits.py" code={testSource(habitsTests, "test_a_new_day_opens_every_habit_and_keeps_streaks")} />
        </Step>
        <Step n={4} title="Run the file">
          <CodeBlock lang="bash" title="Terminal" code={terminal("spidder test test_habits.py", habitsRun)} />
          <P>
            Each test started from the app as it opens, in a page of its own: marking a habit done in one test
            doesn&apos;t carry over into the next.
          </P>
        </Step>
      </Part>

      <Part id="alone" kind="build" title="Test one component alone">
        <P>
          So far every test put the whole app on the page. You can also <C>render</C> one component, with props you
          choose:
        </P>
        <Table
          head={["Render", "When"]}
          rows={[
            ["The whole app", "To check what a person does from start to end. Most of your tests."],
            ["One component", "To check a part with props that are hard to reach from the app, or what it tells its parent through a callback."],
          ]}
        />
        <P>
          <C>HabitRow</C> doesn&apos;t mark anything done itself: it calls <C>on_check</C> with the habit&apos;s id, and
          its parent does the rest. A test of the row alone should check it calls back with the right id.
        </P>
        <Step n={1} title="Try keeping the calls in a list">
          <CodeBlock lang="python" title="test_a_list.py" code={testSource(aList, "test_keeps_what_it_was_called_with")} />
          <CodeBlock lang="bash" title="Terminal" code={terminal("spidder test test_a_list.py", aListRun)} />
          <P>
            As in an app, a lambda can&apos;t change a value in place. The error says what to use instead.
          </P>
        </Step>
        <Step n={2} title="Use calls()">
          <CodeBlock lang="python" title="test_habit_row.py" code={rowTests} />
          <List>
            <li>
              <C>checked = calls()</C> makes a callback that keeps the arguments of each call. Give it to the
              component where the parent&apos;s lambda would go.
            </li>
            <li>
              <C>checked.calls</C> is a list with one entry per call, each a list of its arguments: <C>[[1]]</C> is
              one call, with <C>1</C>. <C>[]</C> is no call at all.
            </li>
            <li>
              The last test checks a done habit can&apos;t be marked again: the button is off, and nothing was called.
            </li>
          </List>
          <CodeBlock lang="bash" title="Terminal" code={terminal("spidder test test_habit_row.py", rowRun)} />
        </Step>
        <Definition term="calls()">
          A stand-in for a parent&apos;s callback. It records what the component calls it with, in <C>.calls</C>, and
          does nothing else.
        </Definition>
      </Part>

      <Part id="timers" kind="build" title="A message that goes away: wait()">
        <P>
          Add a feature: when a habit is marked done, say &quot;Nice! Your streak grew.&quot; for three seconds. A new
          component shows the message and, three seconds after it appears, tells its parent to hide it (
          <Ch slug="lifetime">Lifetime</Ch> covers <C>after</C>):
        </P>
        <CodeBlock lang="python" title="habits.py (Cheer)" code={cheer} />
        <P>
          Add <C>after</C> to the app&apos;s <C>from spidder import ...</C> line. In <C>Habits</C>, one more piece of
          state says whether the message shows, marking a habit done turns it on, and the message turns it off:
        </P>
        <CodeBlock
          lang="python"
          title="habits.py (Habits)"
          code={app}
          mark={[lineOf(app, "cheering, set_cheering"), lineOf(app, "set_cheering(True)"), lineOf(app, "Cheer(")]}
        />
        <P>
          A test can&apos;t sit and wait three seconds: a suite of such tests would take minutes. <C>wait(seconds)</C>{" "}
          moves the page&apos;s clock on at once, and runs whatever was due by then. Add <C>wait</C> to the test
          file&apos;s imports:
        </P>
        <CodeBlock lang="python" title="test_habits.py" code={testSource(habitsTests, "test_cheers_for_three_seconds")} />
        <List>
          <li>
            <C>role=&quot;status&quot;</C> on the message makes a screen reader read it out when it appears, and lets
            the test find it.
          </li>
          <li>
            <C>wait(2.9)</C> checks it is still there just before its time, and <C>wait(0.1)</C> that it is gone right
            after. Together they pin the time to three seconds, not two or four. The test takes a fraction of a second.
          </li>
          <li>
            <C>every</C> runs on the same clock: <C>wait(3)</C> runs an <C>every(1, ...)</C> three times.
          </li>
        </List>
      </Part>

      <Part id="server" kind="build" title="When the habits live on a server">
        <P>
          A real habit tracker keeps your habits on a server. Here is a version that loads them with{" "}
          <C>fetch</C>, adds one with <C>post</C>, and saves a habit as done the same way (
          <Ch slug="fetching">Loading data</Ch> and <Ch slug="sending">Sending data</Ch> cover both). It uses the same{" "}
          <C>Panel</C> and <C>HabitRow</C>:
        </P>
        <CodeBlock lang="python" title="habits_online.py" code={online} />
        <P>
          A test shouldn&apos;t need that server running, or depend on what is in it today. <C>mock_fetch</C> answers in
          its place:
        </P>
        <CodeBlock lang="python" title="test_habits_online.py" code={`${header(onlineTests)}\n\n\n${testSource(onlineTests, "test_shows_loading_until_the_server_answers")}`} />
        <P>
          <C>delay=2</C> answers after two seconds on the page&apos;s clock, so the test sees the loading text first,
          and <C>wait(2)</C> brings the answer.
        </P>
        <CodeBlock
          lang="python"
          title="test_habits_online.py"
          code={`${testSource(onlineTests, "test_adds_a_habit")}\n\n\n${testSource(onlineTests, "test_saves_a_habit_as_done")}`}
        />
        <List>
          <li>
            Set up each answer before the app asks for it: the list before <C>render</C>, the list after saving before
            the click that saves. <Strong>The newest mock answers</Strong>, so mocking a URL again changes what it
            answers next.
          </li>
          <li>
            A mock records each request it answered. <C>added.requests[0].json</C> is what the app sent: the test
            checks the app sent the right thing, not only that the page changed.
          </li>
        </List>
        <CodeBlock
          lang="python"
          title="test_habits_online.py"
          code={`${testSource(onlineTests, "test_says_when_loading_fails")}\n\n\n${testSource(onlineTests, "test_says_when_saving_fails")}`}
        />
        <P>
          <C>status=500</C> and <C>status=503</C> answer as a server that failed. These are the tests that matter most
          and that clicking by hand never covers, because your own server rarely fails while you watch.{" "}
          <C>role=&quot;alert&quot;</C> makes the error both read out and easy to find.
        </P>
      </Part>

      <Part id="running" kind="concept" title="Running some, all, or in your browser">
        <CodeBlock lang="bash" title="Terminal" code={terminal("spidder test", allRun)} />
        <P>
          Fourteen tests, including two that took two and three seconds of the app&apos;s time, in about a second. As
          the suite grows, run only what you are working on:
        </P>
        <CodeBlock lang="bash" title="Terminal" code={terminal("spidder test -k streak", streakRun)} />
        <Table
          head={["Command", "Runs"]}
          rows={[
            [<C key="a">spidder test</C>, "every test file under this folder"],
            [<C key="a">spidder test test_habits.py</C>, "one file, or the test files in a folder"],
            [<C key="a">spidder test -k streak</C>, <>the tests whose file or name has <C key="b">streak</C> in it; <C key="c">-k &quot;done and not online&quot;</C> combines words</>],
            [<C key="a">spidder test --open</C>, "in your own browser: a failing test's page stays on show, and reloading runs the tests again"],
            [<C key="a">spidder test --browser firefox</C>, "in Firefox, or chrome, chromium, edge"],
          ]}
        />
      </Part>

      <Part id="ci" kind="build" title="Run them on every push">
        <P>
          Tests you have to remember to run get forgotten. <Strong>CI</Strong> runs them for you each time you push,
          and marks the commit or pull request with a tick or a cross. On GitHub, add one file to your repository:
        </P>
        <CodeBlock lang="yaml" title=".github/workflows/test.yml" code={workflow} />
        <List>
          <li>
            <C>on</C>: run on each push to <C>main</C> and on each pull request.
          </li>
          <li>
            <C>runs-on: ubuntu-latest</C>: a fresh Linux machine, which comes with Chrome, so <C>spidder test</C> has
            its browser with nothing to install.
          </li>
          <li>
            <C>checkout</C> fetches your code, and <C>setup-python</C> sets up Python.
          </li>
          <li>
            <C>pip install &quot;spidder=={site.version}&quot;</C>: the version you build with (<C>spidder --version</C>{" "}
            says which), so CI tests what you tested.
          </li>
          <li>
            <C>spidder test</C> exits with 0 when every test passes, and with another number when one fails or none
            ran. Anything but 0 fails the job.
          </li>
        </List>
        <P>
          Push it, and open the <Strong>Actions</Strong> tab of the repository to watch it run. A failure&apos;s log is
          what <C>spidder test</C> printed on your machine: the test, the line, and what went wrong.
        </P>
        <Callout kind="tip" title="An app in a folder of the repository">
          If the app isn&apos;t at the top of the repository, add <C>working-directory: my-app</C> under the last{" "}
          <C>run</C>, so the tests run in its folder.
        </Callout>
      </Part>

      <Part id="mistakes" kind="build" title="Mistakes you will make">
        <List>
          <li>
            <Strong>One test that does everything.</Strong> When it fails, you can&apos;t tell which part broke. One
            behaviour per test, named for that behaviour, says what broke from the name alone.
          </li>
          <li>
            <Strong>Checking only the end.</Strong> A test that clicks and checks the message is there passes when
            the message was always there. Check the before as well as the after.
          </li>
          <li>
            <Strong>Testing classes and state.</Strong> <C>&quot;line-through&quot; in el.classes</C> breaks when you
            restyle. Check what a person gets: the button is off, the text changed.
          </li>
          <li>
            <Strong>Waiting for real.</Strong> There is no <C>sleep</C> in a test, and none is needed: actions wait for
            the page, and <C>wait()</C> moves the clock.
          </li>
          <li>
            <Strong>Mocking only the first answer.</Strong> After saving, the app fetches again. Mock what that second
            fetch returns, or the page shows the old list.
          </li>
        </List>
      </Part>

      <Part id="check" kind="concept" title="Check yourself">
        <Quiz
          questions={[
            {
              question: "find(role=\"button\", name=\"Done\") finds three buttons. What is the best fix?",
              options: [
                { text: "Find by CSS class instead" },
                { text: "Give each button an aria_label naming its habit", correct: true },
                { text: "Use find_all and take the first" },
              ],
              explanation:
                "Three buttons a screen reader reads the same are a problem for people too. A name for each fixes the app and the test.",
            },
            {
              question: "A message goes away after 3 seconds. How does a test check that, quickly?",
              options: [
                { text: "It can't: tests can't see timers" },
                { text: "It waits 3 real seconds" },
                { text: "wait(3) moves the page's clock on at once, then it checks", correct: true },
              ],
              explanation: "wait() runs every timer due by then, in order, without the test taking that long.",
            },
            {
              question: "How does a test check what HabitRow passes to on_check?",
              options: [
                { text: "Give it on_check=checked, after checked = calls(), and read checked.calls", correct: true },
                { text: "Append to a list in a lambda" },
                { text: "Read the parent's state" },
              ],
              explanation: "calls() records each call's arguments. A lambda can't change a list in place, in a test as in an app.",
            },
            {
              question: "What makes a CI job fail when a test fails?",
              options: [
                { text: "spidder test exits with a number other than 0", correct: true },
                { text: "GitHub reads the dots" },
                { text: "You have to add a step that checks the output" },
              ],
              explanation: "CI fails a step that exits with anything but 0, and spidder test exits with 1 when a test fails.",
            },
          ]}
        />
      </Part>

      <Part id="recap" kind="concept" title="Recap">
        <Recap
          points={[
            <>Plan tests as what a person does and sees; each line becomes a test named for it.</>,
            <>When a test can&apos;t tell two elements apart, a person often can&apos;t either: give them names, with <C key="a">aria_label</C>.</>,
            <>Render the whole app for most tests, and one component to check what it calls back, with <C key="a">calls()</C>.</>,
            <><C key="a">wait(seconds)</C> moves the clock on at once, for <C key="b">after</C>, <C key="c">every</C> and slow answers.</>,
            <><C key="a">mock_fetch</C> stands in for the server: what it answers, what it was sent, and when it fails.</>,
            <>A workflow file runs <C key="a">spidder test</C> on every push.</>,
          ]}
        />
      </Part>
    </ChapterLayout>
  );
}

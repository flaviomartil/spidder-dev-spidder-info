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

export const metadata: Metadata = { title: "Props that build elements · Learn" };

export default async function Page() {
  const [scoreboard, team, arity, expected] = await Promise.all([
    readLearnDemo("scoreboard"),
    readLearnDemo("team_cells"),
    readError("builder_arity"),
    readError("builder_expected"),
  ]);

  const boardSource = scoreboard.python
    .slice(scoreboard.python.indexOf("@component\ndef Scoreboard"), scoreboard.python.indexOf("@component\ndef Game"))
    .trimEnd();

  return (
    <ChapterLayout
      slug="builders"
      learn={[
        "see why children and callbacks can't put a button in every row of someone else's list",
        "write a component with a prop that builds elements, and call it for each row",
        "pass a lambda that builds elements for some rows and leaves the rest to the component",
        "put your own buttons and badges in the cells of spidder.ui's Table",
        "know what is updated in place and what is swapped when a row changes",
      ]}
    >
      <Part id="problem" kind="concept" title="A button in every row">
        <P>
          You have a component that shows a list: a scoreboard, a table of people, a list of files. It knows how to lay
          out a row. Now you want a <Strong>+1 button in every row</Strong>, and clicking it should change{" "}
          <Strong>your</Strong> state, in the component that uses the scoreboard.
        </P>
        <P>The tools from earlier chapters each get halfway there:</P>
        <Table
          head={["Tool", "Why it isn't enough"]}
          rows={[
            [
              <A key="a" href={`${chapterHref("children-callbacks")}#children`}>children</A>,
              "The caller builds children once, before the component runs. It can't build one button per row, because it doesn't know the rows the component will show.",
            ],
            [
              <A key="a" href={`${chapterHref("children-callbacks")}#callbacks`}>A callback</A>,
              <>The component could draw the button itself and call <C key="b">on_plus(player)</C>. But then the component decides what the button looks like, and which rows get one. Every new kind of button means changing the component.</>,
            ],
          ]}
        />
        <P>
          What you want is to hand the component a small <Strong>recipe</Strong>: &quot;for a row like this, build
          these elements&quot;. The component calls the recipe for each row, with that row, and puts what comes back in
          its place. In Python, a recipe that takes a value and gives something back is a function: a{" "}
          <C>lambda</C>.
        </P>
        <Definition term="Prop that builds elements">
          A prop hinted <C>Callable[[...], Element]</C>. The caller passes a lambda that returns elements, or{" "}
          <C>None</C>. The component calls it in its view, once for each place it is needed, with the values that place
          needs, such as the row. Some frameworks call this a render prop. New in spidder 0.7.0.
        </Definition>
      </Part>

      <Part id="component" kind="concept" title="The component's side">
        <P>Here is the scoreboard. Read the hint on <C>action</C>, and the line that calls it:</P>
        <CodeBlock lang="python" title="scoreboard.py" code={boardSource} />
        <H3>The hint says what it is given</H3>
        <CodeBlock lang="python" code={`action: Callable[[dict], Element] = None`} />
        <List>
          <li>
            <C>Callable</C>, from <C>typing</C>, means &quot;a function&quot;. The list in the first brackets,{" "}
            <C>[dict]</C>, is what it is given: here one dict, the player. <C>Callable[[dict, str], Element]</C> would be
            given two things.
          </li>
          <li>
            <C>Element</C>, imported from <C>spidder</C>, is what it gives back: elements, such as a <C>button</C> or a
            component call. That word is what tells spidder this prop builds elements, rather than being a callback,
            which gives back nothing (<C>None</C>).
          </li>
          <li>
            <C>= None</C> makes it optional: a caller can leave it out. It is the only default allowed.
          </li>
        </List>
        <H3>Calling it, with a fallback</H3>
        <CodeBlock
          lang="python"
          code={`action(player) or span("resting") if action else span("resting")`}
        />
        <P>Read it from the inside out:</P>
        <List ordered>
          <li>
            <C>action(player)</C> asks the caller&apos;s lambda what to show for this player.
          </li>
          <li>
            <C>... or span(&quot;resting&quot;)</C>: if the lambda gave <C>None</C>, show the scoreboard&apos;s own{" "}
            <C>span</C> instead. This is Python&apos;s <C>or</C>: the first value if it is truthy, else the second.
          </li>
          <li>
            <C>... if action else span(&quot;resting&quot;)</C>: if no lambda was passed at all, <C>action</C> is{" "}
            <C>None</C>, and calling <C>None</C> would raise <C>TypeError</C>, as it does in Python. So check first.
          </li>
        </List>
        <Callout kind="tip" title="Required instead of optional">
          Leave out <C>= None</C> and every caller must pass one. Then you can call it without the check:{" "}
          <C>action(player) or span(&quot;resting&quot;)</C>.
        </Callout>
      </Part>

      <Part id="caller" kind="concept" title="The caller's side">
        <P>
          The caller passes a lambda that takes the same values the hint lists, here one player, and returns what to
          show:
        </P>
        <CodeBlock
          lang="python"
          code={`Scoreboard(
    players,
    action=lambda player: button("+1", on_click=lambda: set_players(...))
    if player["playing"]
    else None,
)`}
        />
        <List>
          <li>
            <Strong>Elements, or None.</Strong> <C>X if test else None</C> builds <C>X</C> for the rows that pass the
            test, and gives the rest back to the component&apos;s fallback. Tests can be chained:{" "}
            <C>A if test1 else B if test2 else None</C>.
          </li>
          <li>
            <Strong>A lambda inside a lambda.</Strong> The outer one, <C>lambda player: ...</C>, builds the button. The
            inner one, <C>on_click=lambda: ...</C>, runs later, when the button is clicked. That is the usual click
            handler from <A href={chapterHref("events")}>chapter {chapterIndex("events") + 1}</A>.
          </li>
          <li>
            <Strong>It is your code.</Strong> The lambda is written in your component, so it can read your state and call
            your setters, here <C>set_players</C>. The scoreboard never sees your state; it only calls the lambda.
          </li>
        </List>
      </Part>

      <Part id="build" kind="build" title="Build a scoreboard">
        <Step n={1} title="Write it">
          <P>
            <C>Scoreboard</C> shows each player&apos;s name and score, and leaves the end of the row to{" "}
            <C>action</C>. <C>Game</C> owns the players, and gives a <Strong>+1</Strong> and a <Strong>Rest</Strong>{" "}
            button to everyone who is playing. Players who are resting get the scoreboard&apos;s own &quot;resting&quot;.
          </P>
          <CodeBlock lang="python" title="scoreboard.py" code={scoreboard.python} />
        </Step>
        <Step n={2} title="Try it">
          <LiveExample src="/live/learn/scoreboard.js" exportName="Game" title="scoreboard.py, compiled and running" />
          <List>
            <li>
              Click <Strong>+1</Strong> beside Ada. Her score and the total change. Her buttons are not built again.
            </li>
            <li>
              Click <Strong>Rest</Strong> beside Grace. The lambda now gives <C>None</C> for her, so her buttons are
              swapped for the scoreboard&apos;s &quot;resting&quot;.
            </li>
            <li>
              Click <Strong>Everyone plays</Strong>. Alan and Grace get buttons, built by your lambda; Ada&apos;s stay as
              they were.
            </li>
          </List>
        </Step>
        <Step n={3} title="Follow one click">
          <Timeline
            steps={[
              { label: "You click +1 beside Ada", body: <>The button runs its handler, the inner lambda.</> },
              {
                label: "Your state changes",
                body: (
                  <>
                    <C>set_players</C> gets a new list, where Ada&apos;s dict has <C>score</C> 5. It runs in{" "}
                    <C>Game</C>: the button was built by <C>Game</C>&apos;s lambda, so it calls <C>Game</C>&apos;s setter.
                  </>
                ),
              },
              {
                label: "The scoreboard's rows follow",
                body: (
                  <>
                    <C>players</C> is passed to <C>Scoreboard</C>. Each row has a key, so Ada&apos;s row is kept, and its{" "}
                    <C>player</C> is now her new dict. The texts that read it are written in place.
                  </>
                ),
              },
              {
                label: "The lambda's choice is checked",
                body: (
                  <>
                    The lambda&apos;s test, <C>player[&quot;playing&quot;]</C>, is still <C>True</C>. Same choice, so the
                    buttons are left alone. Only a change of choice, as with <Strong>Rest</Strong>, swaps them.
                  </>
                ),
              },
            ]}
          />
        </Step>
        <Step n={4} title="Read the wires">
          <WireMap explain={scoreboard.explain} />
          <List>
            <li>
              Under <C>Scoreboard</C>, <C>player</C> drives the row&apos;s two texts and <C>argument 1 of `action`</C>:
              the row&apos;s data goes into your lambda, live.
            </li>
            <li>
              Under <C>Game</C>, <C>player</C> is <C>given by Scoreboard&apos;s `action`</C>: it is the lambda&apos;s
              parameter, written in <C>Game</C> but filled by the scoreboard. Its one wire is{" "}
              <C>which branch of Scoreboard&apos;s `action` builds</C>: the <C>if player[&quot;playing&quot;]</C> test.
              That is the swap you saw when you clicked Rest.
            </li>
          </List>
        </Step>
      </Part>

      <Part id="table" kind="build" title="Your own cells in spidder.ui's Table">
        <P>
          <C>Table</C> from <A href={chapterHref("library")}>the component library</A> has a prop like{" "}
          <C>action</C>, called <C>cell</C>:
        </P>
        <CodeBlock lang="python" code={`cell: Callable[[dict, str], Element] = None`} />
        <P>
          It is given two things: the <Strong>row</Strong>, one of your dicts, and the <Strong>column&apos;s key</Strong>,
          such as <C>&quot;status&quot;</C>. So one lambda can decide every cell of the table: check the key, and return
          elements for the columns you want to fill, or <C>None</C> for the table&apos;s own.
        </P>
        <Step n={1} title="Write it">
          <CodeBlock lang="python" title="team_cells.py" code={team.python} />
          <List>
            <li>
              <C>&quot;actions&quot;</C> is a column only the lambda fills: no row has an <C>&quot;actions&quot;</C>{" "}
              value. It has <C>&quot;sortable&quot;: False</C>, since there is nothing to sort by.
            </li>
            <li>
              For <C>&quot;status&quot;</C>, the lambda shows the table&apos;s own badge <Strong>and</Strong> a button.{" "}
              <C>TableCell(STATUS, row)</C> is what the table would have shown there by itself, so you can add to a cell
              rather than replace it.
            </li>
            <li>Every other column gets <C>None</C>: names with avatars, and roles, as the table draws them.</li>
          </List>
        </Step>
        <Step n={2} title="Try it">
          <LiveExample src="/live/learn/team_cells.js" exportName="Team" light title="team_cells.py, compiled and running" />
          <List>
            <li>
              Click <Strong>Swap</Strong> beside a status. The badge changes from Active to Away: the row&apos;s data
              changed, so the cell is updated in place.
            </li>
            <li>
              Click the <Strong>Name</Strong> header to sort, then <Strong>Remove</Strong> someone. The right person
              goes: the lambda was given that row, wherever sorting moved it.
            </li>
            <li>Remove everyone, and the table shows its <C>empty</C> text.</li>
          </List>
        </Step>
        <Callout kind="note" title="Needs spidder-ui 0.2.0">
          <C>cell=</C> and <C>TableCell</C> are in spidder-ui 0.2.0, which needs spidder 0.7.0. If the compiler says{" "}
          <C>Table()</C> has no parameter <C>cell</C>, upgrade both: <C>pip install -U spidder spidder-ui</C>.{" "}
          <C>spidder --version</C> shows which you have.
        </Callout>
      </Part>

      <Part id="mistakes" kind="build" title="Mistakes you will make">
        <div className="my-6">
          <ErrorTerminal
            errors={[
              { id: "builder_arity", label: "The lambda's parameters", file: "builder_arity.py", output: arity },
              { id: "builder_expected", label: "Elements, not a lambda", file: "builder_expected.py", output: expected },
            ]}
          />
        </div>
        <List>
          <li>
            <Strong>The wrong number of parameters.</Strong> The component calls <C>action(name)</C> with one value, so
            the lambda must take one. Check the hint: <C>Callable[[str], Element]</C> is one.
          </li>
          <li>
            <Strong>Passing elements instead of a lambda.</Strong> <C>action=button(&quot;Hi&quot;)</C> is one button,
            built once. The component needs a recipe it can call per row: <C>action=lambda name: button(&quot;Hi&quot;)</C>.
          </li>
          <li>
            <Strong>Calling an optional one without checking.</Strong> If the caller passed nothing,{" "}
            <C>action(player)</C> raises <C>TypeError: &apos;NoneType&apos; object is not callable</C> when the page
            runs, as in Python. Write <C>... if action else ...</C>.
          </li>
          <li>
            <Strong>Using it as a value.</Strong> <C>p(action)</C>, or <C>x = action(row)</C> in the body, is a compile
            error: it builds elements, so it is called only where they go in the view.
          </li>
        </List>
      </Part>

      <Part id="check" kind="concept" title="Check yourself">
        <Quiz
          questions={[
            {
              question: "Why can't `children` put a different button in each row of a list the component shows?",
              options: [
                { text: "Because children can only hold one element" },
                { text: "Because the caller builds children once, without knowing the rows", correct: true },
                { text: "Because buttons can't be children" },
              ],
              explanation: "Children are built by the caller and placed by the component. A lambda can be called once per row, with that row.",
            },
            {
              question: "A `cell` lambda returns `None` for the \"name\" column. What does the Table show there?",
              options: [
                { text: "Nothing: the cell is empty" },
                { text: "The text \"None\"" },
                { text: "Its own cell: the name, with an avatar if the column asks for one", correct: true },
              ],
              explanation: "None means \"use your own\": the component's fallback after `or`, which for Table is TableCell.",
            },
            {
              question: "Ada's score changes, and the lambda's test `player[\"playing\"]` is still True. What happens to her buttons?",
              options: [
                { text: "They are built again with the new data" },
                { text: "They stay; what reads her data is updated in place", correct: true },
                { text: "The whole scoreboard is built again" },
              ],
              explanation: "A cell is swapped only when the lambda's choice changes. Otherwise its elements stay, and their wires write the new values.",
            },
            {
              question: "Whose state can the lambda's `on_click` change?",
              options: [
                { text: "Only the component's, since the component calls the lambda" },
                { text: "The caller's, since the lambda is written in the caller", correct: true },
                { text: "Neither: lambdas can't change state" },
              ],
              explanation: "The lambda is the caller's code: it reads the caller's state and calls the caller's setters.",
            },
          ]}
        />
      </Part>

      <Part id="recap" kind="concept" title="Recap">
        <Recap
          points={[
            <>
              A prop hinted <C>Callable[[...], Element]</C>, with <C>Element</C> from <C>spidder</C>, builds elements.
              The caller passes a lambda; the component calls it in its view, with each row.
            </>,
            <>
              <C>action(row) or own if action else own</C>: <C>None</C> from the lambda, or no lambda at all, shows the
              component&apos;s own.
            </>,
            <>
              The lambda is the caller&apos;s code: it reads the caller&apos;s state and calls its setters, though the
              component decides where its elements go.
            </>,
            <>
              What the lambda is given is live: a row&apos;s new data is written in place, and a cell is swapped only
              when the lambda&apos;s choice changes.
            </>,
            <>
              <C>Table(columns, rows, cell=lambda row, key: ...)</C> puts your own elements in cells, and{" "}
              <C>TableCell(column, row)</C> is the table&apos;s own.
            </>,
          ]}
        />
      </Part>
    </ChapterLayout>
  );
}

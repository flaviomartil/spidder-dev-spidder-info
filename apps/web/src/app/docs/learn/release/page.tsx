import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CodeBlock } from "@/components/docs/CodeBlock";
import { LiveExample } from "@/components/docs/LiveExample";
import { A, C, Callout, H3, List, P, Step, Strong, Table } from "@/components/docs/prose";
import { ChapterLayout, Definition, Part, Recap } from "@/components/learn/ChapterLayout";
import { Quiz } from "@/components/learn/Quiz";
import { readDemo } from "@/lib/demos";
import { chapterHref, chapterIndex, type ChapterSlug } from "@/lib/learn";

export const metadata: Metadata = { title: "Shipping a release build · Learn" };

type Size = { development: number; release: number; releaseRaw?: number };
type Sizes = Record<"counter" | "list" | "tasks" | "tracker" | "runtime", Size>;

function Ch({ slug, children }: { slug: ChapterSlug; children: ReactNode }) {
  return <A href={chapterHref(slug)}>{children}</A>;
}

const bytes = (n: number) => `${n.toLocaleString("en-US")} B`;
const smaller = (s: Size) => `${Math.round((1 - s.release / s.development) * 100)}%`;

export default async function Page() {
  const [sizesJson, bundle] = await Promise.all([
    readDemo("public/live/learn/release/sizes.json"),
    readDemo("public/live/learn/release/counter/counter.js"),
  ]);
  const sizes = JSON.parse(sizesJson) as Sizes;
  const lines = bundle.trimEnd().split("\n");
  const head = lines.slice(0, 6).join("\n");
  const tail = lines.slice(-6).join("\n");

  const apps: { key: keyof Sizes; name: ReactNode; uses: string }[] = [
    { key: "counter", name: <C>counter.py</C>, uses: "state and text" },
    { key: "tasks", name: <C>tasks.py</C>, uses: "three components, a keyed list, attributes" },
    { key: "list", name: <C>list.py</C>, uses: "a keyed list, a conditional" },
    { key: "tracker", name: <>the tracker (3 files)</>, uses: "everything in the course" },
  ];

  return (
    <ChapterLayout
      slug="release"
      learn={[
        "learn the difference between the build you work on and the build you ship",
        "see the three steps that make a release bundle: tree-shaking, scoping and minifying",
        "build a counter and the multi-file tracker for release, and put a bundle on a page",
        "measure how much smaller each app gets, and understand why some gain more",
      ]}
    >
      <Part id="two-builds" kind="concept" title="Two kinds of build">
        <P>
          Every build so far has been a <Strong>development build</Strong>. It is made for reading: one JavaScript file
          per Python file, the full runtime with its comments, and real <C>import</C> lines, so you can open any file in
          your browser&apos;s developer tools and set a breakpoint on a line you recognise.
        </P>
        <P>
          That is the right build while you work, and the wrong one to ship. A visitor doesn&apos;t read your code. They
          download it, and every byte they don&apos;t need is waiting time. So <C>spidderc</C> has a second build:
        </P>
        <Table
          head={["", <C key="a">spidderc app.py</C>, <C key="a">spidderc app.py --release</C>]}
          rows={[
            ["For", "working on it", "shipping it"],
            ["Output", <>one <C key="a">.js</C> per <C key="b">.py</C>, plus <C key="c">runtime.js</C></>, <Strong key="a">one file</Strong>],
            ["Runtime", "all of it, with comments", "only what the app uses"],
            ["Readable in developer tools", "yes", "not really"],
            ["Imports between files", <>real <C key="a">import</C> lines</>, "none: everything is inside"],
          ]}
        />
        <Definition term="Release build">
          The version of your app you ship: one small file holding your components and only the parts of the runtime
          they use. It behaves exactly like the development build.
        </Definition>
      </Part>

      <Part id="inside" kind="concept" title="What goes into a bundle">
        <Definition term="Bundle">
          Several files of code combined into one. A release build is a bundle: your entry file, every file it imports,
          and the runtime, in a single module.
        </Definition>
        <P>Three steps turn your app into one:</P>
        <H3>1. Tree-shaking: leave out what nothing uses</H3>
        <P>
          The runtime holds everything any app might need: state, effects, conditionals, keyed lists, attributes. A
          counter uses only some of it. The compiler starts from what your compiled code actually calls, keeps each part
          of the runtime only if something kept refers to it, and drops the rest.
        </P>
        <Definition term="Tree-shaking">
          Leaving out code nothing uses. The name comes from shaking a tree so the dead leaves fall off.
        </Definition>
        <P>
          The counter from <Ch slug="live-values">chapter {chapterIndex("live-values") + 1}</Ch> has no conditional, no list and no dynamic attribute, so
          its bundle has none of the code for them. An app pays only for the features it uses.
        </P>
        <H3>2. Scoping: names can&apos;t collide</H3>
        <P>
          The runtime, and each file of your app, is wrapped so its names stay inside it. Two files can both define a
          component called <C>Icon</C>, and a component called <C>run</C> can&apos;t clash with a function of the same
          name in the runtime.
        </P>
        <H3>3. Minifying: remove what only people need</H3>
        <Definition term="Minifying">
          Removing what only people need, such as comments and indentation, to make code smaller.
        </Definition>
        <P>
          Most minifiers go further: they rename variables and rewrite expressions. A bug in that rewriting becomes a bug
          in your shipped app that you can&apos;t reproduce from your own code. spidder&apos;s minifier is deliberately
          plainer:
        </P>
        <List>
          <li>It removes comments and indentation, and nothing else. No renaming, no rewriting.</li>
          <li>
            Wherever the code had a line break, it keeps one. JavaScript treats some line breaks as the end of a
            statement, so keeping all of them means the code is split up exactly as before.
          </li>
          <li>Strings and regular expressions are copied byte for byte.</li>
        </List>
        <P>
          Renaming would save a little more. But once the file is gzipped, as every web server sends it, comments and
          indentation are most of what renaming would have saved. The trade is a slightly bigger file for a minifier that
          can&apos;t change what your code means.
        </P>
      </Part>

      <Part id="build" kind="build" title="Build for release">
        <Step n={1} title="Build the counter">
          <P>
            Add <C>--release</C>, and give the bundle a folder of its own so it doesn&apos;t mix with your development
            build:
          </P>
          <CodeBlock
            lang="bash"
            title="Terminal"
            code={`$ spidderc counter.py --release --out-dir dist/release
compiled counter.py -> dist/release/counter.js (release, ${sizes.counter.releaseRaw} bytes)`}
          />
          <Callout kind="warning" title="Use a separate folder">
            Both builds write to <C>dist/</C> unless told otherwise, and the file names are the same. A release build
            into <C>dist/</C> replaces the development <C>counter.js</C>, and leaves the old <C>runtime.js</C> beside it.
            Keep them apart with <C>--out-dir dist/release</C>.
          </Callout>
        </Step>
        <Step n={2} title="Look inside">
          <P>This is the start of the real bundle. Your code is near the end, after the parts of the runtime it uses:</P>
          <CodeBlock lang="javascript" title="dist/release/counter.js" code={`${head}\n...`} />
          <P>
            The file still has one statement per line, because the minifier keeps every line break. And it ends by
            exporting your component, along with <C>mount</C> from the runtime inside it:
          </P>
          <CodeBlock lang="javascript" title="dist/release/counter.js (end)" code={tail} />
        </Step>
        <Step n={3} title="Put it on a page">
          <P>
            A bundle imports nothing, so a page needs only the one file. <C>mount</C> comes from the bundle itself:
          </P>
          <CodeBlock
            lang="tsx"
            title="dist/release/index.html"
            code={`<div id="app"></div>
<script type="module">
  import { mount, Counter } from "./counter.js";
  mount(Counter, document.getElementById("app"));
</script>`}
          />
          <P>This is that bundle, running. It behaves like the development build in <Ch slug="live-values">the live values chapter</Ch>, write for write:</P>
          <LiveExample src="/live/learn/release/counter/counter.js" exportName="Counter" bundle title="counter.js, release bundle" />
          <P>
            Two writes per click, as before. spidder&apos;s own test suite checks this for every feature: each browser
            test runs twice, once against each build, and must count exactly the same DOM operations both times.
          </P>
        </Step>
        <Step n={4} title="Bundle the multi-file tracker">
          <P>
            The tracker from <Ch slug="files">the last chapter</Ch> has three files. The release build puts them all into
            one:
          </P>
          <CodeBlock
            lang="bash"
            title="Terminal"
            code={`$ spidderc app.py --release --out-dir dist/release
compiled app.py -> dist/release/app.js (release, ${sizes.tracker.releaseRaw} bytes) (with 2 imported files)`}
          />
          <LiveExample src="/live/learn/release/tracker/app.js" exportName="Habits" bundle title="app.js: three files in one bundle" />
        </Step>
      </Part>

      <Part id="sizes" kind="concept" title="How much smaller">
        <P>
          These are the course&apos;s own apps, measured when this site was built. Sizes are gzipped, which is how a web
          server sends them. &quot;Development&quot; is everything a development build ships: each module plus the full
          runtime.
        </P>
        <Table
          head={["App", "Uses", "Development", "Release", "Smaller by"]}
          rows={apps.map((a) => [
            a.name,
            a.uses,
            bytes(sizes[a.key].development),
            <Strong key="r">{bytes(sizes[a.key].release)}</Strong>,
            smaller(sizes[a.key]),
          ])}
        />
        <P>
          The counter shrinks the most because it uses the least: most of the runtime simply isn&apos;t in its bundle.
          The tracker uses nearly every feature, so tree-shaking can drop less, and minifying does most of the work. For
          comparison, the whole runtime alone goes from {bytes(sizes.runtime.development)} to{" "}
          {bytes(sizes.runtime.release)} by minifying, before anything is left out.
        </P>
        <Callout kind="note" title="One app per page">
          Each bundle carries its own runtime. That is right for one app on a page. Two separate bundles on the same page
          would each bring a copy, so build one app that contains both instead.
        </Callout>
      </Part>

      <Part id="when" kind="concept" title="Which build, when">
        <List>
          <li>
            <Strong>While you work:</Strong> <C>spidderc dev app.py</C>. It serves a development build and reloads on
            every save, so you can read and debug what runs.
          </li>
          <li>
            <Strong>To see the files:</Strong> <C>spidderc app.py</C>, a development build into <C>dist/</C>.
          </li>
          <li>
            <Strong>To ship:</Strong> <C>spidderc app.py --release --out-dir dist/release</C>, then upload that folder.
          </li>
        </List>
        <P>
          Because both builds come from the same compiled form and the tests prove they behave the same, a bug you find
          in the shipped app can be chased in the development build.
        </P>
      </Part>

      <Part id="check" kind="concept" title="Check yourself">
        <Quiz
          questions={[
            {
              question: "What does tree-shaking remove from a counter's bundle?",
              options: [
                { text: "Comments and indentation" },
                { text: "The runtime code for features the counter doesn't use, like lists and conditionals", correct: true },
                { text: "Unused components from your own files" },
              ],
              explanation: "Tree-shaking keeps only what your compiled code refers to. Removing comments and indentation is minifying, the third step.",
            },
            {
              question: "Why doesn't spidder's minifier rename variables?",
              options: [
                { text: "Renaming would make the bundle bigger" },
                { text: "So it can't change what the code means; after gzip, renaming saves little more", correct: true },
                { text: "Browsers don't allow short variable names" },
              ],
              explanation: "Removing only comments and indentation, and keeping every line break, means the minified code splits into statements exactly as the original did.",
            },
            {
              question: "You run `spidderc app.py --release` with no `--out-dir`. What happens to your development build in `dist/`?",
              options: [
                { text: "Nothing: release builds go to their own folder" },
                { text: "The bundle replaces `dist/app.js`, and the other development files are left beside it", correct: true },
                { text: "The compiler refuses to overwrite it" },
              ],
              explanation: "Both builds default to `dist/` and use the same file names. Pass `--out-dir dist/release` to keep them apart.",
            },
            {
              question: "Which app gets the biggest saving from a release build?",
              options: [
                { text: "The one that uses the most features" },
                { text: "The one that uses the fewest features", correct: true },
                { text: "They all shrink by the same amount" },
              ],
              explanation: "An app pays for what it uses. The fewer features, the more of the runtime tree-shaking can leave out.",
            },
          ]}
        />
      </Part>

      <Part id="recap" kind="concept" title="Recap">
        <Recap
          points={[
            <>
              Work with the development build; ship the <Strong>release build</Strong>:{" "}
              <C>spidderc app.py --release --out-dir dist/release</C>.
            </>,
            <>A release build is one file: your entry file, everything it imports, and only the runtime it uses.</>,
            <>
              <Strong>Tree-shaking</Strong> drops unused runtime; <Strong>minifying</Strong> drops comments and indentation,
              and never renames or rewrites.
            </>,
            <>Both builds behave identically, down to the number of DOM writes. Apps that use less shrink more.</>,
          ]}
        />
      </Part>
    </ChapterLayout>
  );
}

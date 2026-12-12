import { CodeBlock } from "@/components/docs/CodeBlock";
import { LiveExample } from "@/components/docs/LiveExample";
import { A, C, List, P } from "@/components/docs/prose";
import { readDemo } from "@/lib/demos";
import type { Example } from "@/lib/examples";
import { chapterHref, chapterIndex, chapters } from "@/lib/learn";

/** Render `code` spans in a short string. */
function Inline({ text }: { text: string }) {
  return <>{text.split(/(`[^`]+`)/).map((part, i) => (part.startsWith("`") ? <C key={i}>{part.slice(1, -1)}</C> : part))}</>;
}

function kb(bytes: number) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

/** One example: what it is, the app running, its code, what to notice, and how to run it. */
export async function ExampleBody({ example, size }: { example: Example; size: number }) {
  const file = `${example.id}.py`;
  const others = example.files ?? [];
  const [python, compiled, ...otherSources] = await Promise.all([
    readDemo(`spidder/examples/${file}`),
    readDemo(`public/live/examples/${example.id}.js`),
    ...others.map((other) => readDemo(`spidder/examples/${other}`)),
  ]);
  const data = example.id === "team" ? await readDemo("public/team.json") : null;

  return (
    <>
      <P>{example.summary}</P>
      <LiveExample src={`/live/examples/${example.id}.js`} exportName={example.exportName} light title={`${file}, live`} />
      <CodeBlock code={python.trimEnd()} lang="python" title={file} />
      {others.map((other, i) => (
        <CodeBlock key={other} code={otherSources[i].trimEnd()} lang="python" title={other} />
      ))}
      {data && (
        <>
          <P>
            The server is played by JSON files. <C>spidder dev</C> serves them from a <C>public/</C> folder beside the
            app: <C>public/team.json</C> is the list, and <C>public/team/1.json</C> to <C>3.json</C> are the details.
          </P>
          <CodeBlock code={data.trimEnd()} lang="javascript" title="public/team.json" numbers={false} />
        </>
      )}

      <h3 className="mt-8 mb-1 text-[16px] font-semibold tracking-tight text-silk">What to notice</h3>
      <List>
        {example.notice.map((line) => (
          <li key={line}>
            <Inline text={line} />
          </li>
        ))}
      </List>

      <div className="mt-6 grid gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] px-5 py-4 text-[14px] text-silk-2 sm:grid-cols-[auto_1fr] sm:gap-x-6">
        <span className="text-silk-3">Run it</span>
        <span>
          <C>spidder dev {file}</C>
          {others.length > 0 && (
            <>
              {" "}
              with{" "}
              {others.map((other, i) => (
                <span key={other}>
                  {i > 0 && " and "}
                  <C>{other}</C>
                </span>
              ))}{" "}
              beside it
            </>
          )}
          {data && (
            <>
              {" "}
              with the <C>public/</C> folder beside it
            </>
          )}
        </span>
        <span className="text-silk-3">Release build</span>
        <span>{kb(size)} gzipped, runtime included</span>
        <span className="text-silk-3">Learn it</span>
        <span className="flex flex-wrap gap-x-4 gap-y-1">
          {example.chapters.map((slug) => (
            <A key={slug} href={chapterHref(slug)}>
              {chapterIndex(slug) + 1}. {chapters[chapterIndex(slug)].title}
            </A>
          ))}
        </span>
      </div>

      <details className="mt-6 rounded-xl border border-white/[0.07] bg-white/[0.02] px-5 py-3">
        <summary className="cursor-pointer text-[14px] font-medium text-silk-2 select-none">The JavaScript it compiles to</summary>
        <P className="mt-3">
          A development build of <C>{file}</C>, as <C>spidder dev</C> serves it. Each value that changes has its own
          small update, and nothing else is ever rewritten.
        </P>
        <CodeBlock code={compiled.trimEnd()} lang="javascript" title={`${example.id}.js`} />
      </details>
    </>
  );
}

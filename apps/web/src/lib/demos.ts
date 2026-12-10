import { readFile } from "node:fs/promises";
import { cacheLife } from "next/cache";
import path from "node:path";

const root = process.cwd();

/**
 * Read a file the demo script produced: the Python source in spidder/,
 * its compiled output in public/live/, or a captured compiler error.
 * The page shows exactly what runs.
 */
export async function readDemo(relative: string): Promise<string> {
  "use cache";
  cacheLife("max");
  // Read at build time only; keep the tracer from bundling the whole project.
  return readFile(path.join(/*turbopackIgnore: true*/ root, relative), "utf8");
}

export type LearnDemo = { name: string; file: string; python: string; compiled: string; explain: string };

/** A tutorial demo from spidder/learn/: its Python source, its compiled module and its `spidderc explain` report. */
export async function readLearnDemo(name: string): Promise<LearnDemo> {
  const [python, compiled, explain] = await Promise.all([
    readDemo(`spidder/learn/${name}.py`),
    readDemo(`public/live/learn/${name}.js`),
    readDemo(`public/live/learn/explain/${name}.txt`),
  ]);
  return { name, file: `${name}.py`, python, compiled, explain: explain.trimEnd() };
}

/** A captured compiler error from spidder/errors/, by file name without `.py`. */
export async function readError(id: string): Promise<string> {
  return (await readDemo(`public/live/errors/${id}.txt`)).trimEnd();
}

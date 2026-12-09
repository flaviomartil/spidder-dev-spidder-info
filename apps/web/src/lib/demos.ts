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

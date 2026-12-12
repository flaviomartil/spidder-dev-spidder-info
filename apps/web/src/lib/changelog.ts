import { readDemo } from "@/lib/demos";
import { site } from "@/lib/site";

/**
 * The compiler repo's CHANGELOG.md, which `pnpm demos` copies to spidder/CHANGELOG.md, read into
 * releases. It understands the Markdown that file uses and no more: `##` releases, `###` kinds of
 * change, paragraphs, `-` lists (nested by two spaces), fenced code, and inline **bold**, `code` and
 * [links](url).
 */

export type Block =
  | { kind: "p"; text: string }
  | { kind: "list"; items: Block[][] }
  | { kind: "code"; lang: string; code: string };

export type Release = {
  /** "Unreleased", or a version such as "0.4.0". */
  version: string;
  /** Its page is /changelog/<id>: "unreleased", or the version. */
  id: string;
  /** The paragraph under the heading that sums the release up. */
  summary: Block[];
  /** Added, Changed, Fixed, …; a release without them has one section with no title. */
  sections: { title: string | null; blocks: Block[] }[];
};

const indent = (line: string) => line.length - line.trimStart().length;
const startsBlock = (line: string) => line.startsWith("- ") || line.startsWith("```");

/** Parse lines that are already at the left margin into blocks. */
function blocks(lines: string[]): Block[] {
  const out: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.trim() === "") {
      i++;
    } else if (line.startsWith("```")) {
      const lang = line.slice(3).trim() || "python";
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) code.push(lines[i++]);
      i++; // the closing fence
      out.push({ kind: "code", lang, code: code.join("\n") });
    } else if (line.startsWith("- ")) {
      // An item is its first line plus every following line indented by two, blank lines included
      // when more indented lines follow. Items separated by blank lines stay in one list.
      const body = [line.slice(2)];
      i++;
      while (i < lines.length) {
        if (lines[i].trim() === "") {
          let next = i;
          while (next < lines.length && lines[next].trim() === "") next++;
          if (next < lines.length && indent(lines[next]) >= 2) {
            body.push(...lines.slice(i, next).map(() => ""));
            i = next;
            continue;
          }
          break;
        }
        if (indent(lines[i]) < 2) break;
        body.push(lines[i++].slice(2));
      }
      const last = out[out.length - 1];
      if (last?.kind === "list") last.items.push(blocks(body));
      else out.push({ kind: "list", items: [blocks(body)] });
    } else {
      const text: string[] = [];
      while (i < lines.length && lines[i].trim() !== "" && (text.length === 0 || !startsBlock(lines[i]))) {
        text.push(lines[i++].trim());
      }
      out.push({ kind: "p", text: text.join(" ") });
    }
  }
  return out;
}

export function parseChangelog(markdown: string): { intro: Block[]; releases: Release[] } {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const releaseStarts = lines.flatMap((l, i) => (l.startsWith("## ") ? [i] : []));
  const head = lines.slice(0, releaseStarts[0] ?? lines.length).filter((l) => !l.startsWith("# "));

  const releases = releaseStarts.map((start, r) => {
    const version = lines[start].slice(3).trim();
    const body = lines.slice(start + 1, releaseStarts[r + 1] ?? lines.length);
    const kindStarts = body.flatMap((l, i) => (l.startsWith("### ") ? [i] : []));
    const summary = kindStarts.length ? blocks(body.slice(0, kindStarts[0])) : [];
    const sections = kindStarts.length
      ? kindStarts.map((k, s) => ({
          title: body[k].slice(4).trim(),
          blocks: blocks(body.slice(k + 1, kindStarts[s + 1] ?? body.length)),
        }))
      : splitLead(blocks(body));
    if (!kindStarts.length) summary.push(...sections.shift()!.blocks);
    return { version, id: version.toLowerCase(), summary, sections };
  });

  return { intro: blocks(head), releases };
}

/** A release with no `###`: its opening paragraphs are the summary, the rest one untitled section. */
function splitLead(all: Block[]) {
  const lead = all.findIndex((b) => b.kind !== "p");
  const cut = lead === -1 ? all.length : lead;
  return [
    { title: null, blocks: all.slice(0, cut) },
    { title: null, blocks: all.slice(cut) },
  ];
}

export async function readChangelog() {
  const changelog = parseChangelog(await readDemo("spidder/CHANGELOG.md"));
  // The site says which version is on PyPI; the changelog's newest release must agree.
  const latest = changelog.releases.find((r) => r.version !== "Unreleased");
  if (latest && latest.version !== site.version) {
    throw new Error(
      `CHANGELOG.md's newest release is ${latest.version} but site.version is ${site.version}: update src/lib/site.ts`,
    );
  }
  return changelog;
}

export function releaseHref(release: Release): string {
  return `/changelog/${release.id}`;
}

/** The changelog as pages: all releases at /changelog, then each release, newest first. */
export function changelogToc(releases: Release[]) {
  const unreleased = releases.filter((r) => r.version === "Unreleased");
  const shipped = releases.filter((r) => r.version !== "Unreleased");
  return [
    { group: "Changelog", items: [{ href: "/changelog", label: "All releases" }] },
    ...(unreleased.length ? [{ group: "Coming next", items: unreleased.map((r) => ({ href: releaseHref(r), label: "Unreleased" })) }] : []),
    { group: "Releases", items: shipped.map((r) => ({ href: releaseHref(r), label: r.version })) },
  ];
}

/** How many list items each kind of change has, for the overview: { Added: 12, Changed: 5 }. */
export function changeCounts(release: Release): [string, number][] {
  return release.sections.flatMap((s) => {
    const count = s.blocks.reduce((n, b) => n + (b.kind === "list" ? b.items.length : 0), 0);
    return s.title && count ? [[s.title, count] as [string, number]] : [];
  });
}

import { CodeBlock } from "./CodeBlock";
import { C, Callout, List, P, Strong } from "./prose";
import { Tabs } from "./Tabs";

/**
 * Making a virtual environment and installing spidder into it, with uv or
 * with pip, then the page's own next commands (`then`). Every command here
 * was run as written against spidder from PyPI; keep it that way.
 */
export function SetupTabs({ then }: { then: string }) {
  const uv = `# Once: install uv (https://docs.astral.sh/uv/)
curl -LsSf https://astral.sh/uv/install.sh | sh        # macOS and Linux
# Windows (PowerShell):
# powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"

uv venv                        # make .venv here (uv fetches Python if you have none)
source .venv/bin/activate      # Windows: .venv\\Scripts\\activate
uv pip install spidder
${then}`;

  const pip = `python3 -m venv .venv          # Windows: py -m venv .venv
source .venv/bin/activate      # Windows: .venv\\Scripts\\activate
pip install spidder
${then}`;

  return (
    <>
      <P>
        First, a <Strong>virtual environment</Strong>: a folder, <C>.venv</C>, that holds the packages for your
        spidder work, so they never mix with the rest of your computer&apos;s Python. Make it with either tool. Both
        end in the same place.
      </P>
      <Tabs
        label="How to set up"
        tabs={[
          {
            id: "uv",
            label: "uv",
            content: (
              <>
                <CodeBlock lang="bash" title="Terminal, with uv" code={uv} />
                <P>
                  <C>uv</C> is a fast installer for Python packages. It needs nothing installed first, not even Python:{" "}
                  <C>uv venv</C> downloads one if your computer doesn&apos;t have Python 3.10 or newer.
                </P>
              </>
            ),
          },
          {
            id: "pip",
            label: "pip and venv",
            content: (
              <>
                <CodeBlock lang="bash" title="Terminal, with pip" code={pip} />
                <P>
                  <C>venv</C> and <C>pip</C> come with Python, so there is nothing else to install. You need Python 3.10
                  or newer: <C>python3 --version</C> (Windows: <C>py --version</C>) shows yours.
                </P>
              </>
            ),
          },
        ]}
      />
      <Callout kind="note" title="If something doesn't work">
        <List>
          <li>
            <Strong>
              <C>spidder: command not found</C>.
            </Strong>{" "}
            The environment isn&apos;t active in this terminal. Run the <C>activate</C> line again; it lasts until you
            close the terminal, and your prompt starts with <C>(.venv)</C> while it&apos;s on. <C>deactivate</C> turns
            it off.
          </li>
          <li>
            <Strong>Windows says running scripts is disabled.</Strong> PowerShell blocks <C>activate</C> until you
            allow your own scripts, once: <C>Set-ExecutionPolicy -Scope CurrentUser RemoteSigned</C>.
          </li>
          <li>
            <Strong>Using git?</Strong> Keep <C>.venv</C> out of it: add a line <C>.venv/</C> to your{" "}
            <C>.gitignore</C>. The next release of spidder adds it to the <C>.gitignore</C> that{" "}
            <C>spidder new</C> writes.
          </li>
          <li>
            <Strong>Upgrading</Strong> later is <C>uv pip install -U spidder</C> or <C>pip install -U spidder</C>,
            with the environment active.
          </li>
        </List>
      </Callout>
    </>
  );
}

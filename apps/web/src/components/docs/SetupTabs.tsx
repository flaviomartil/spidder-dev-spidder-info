import { CodeBlock } from "./CodeBlock";
import { C, Callout, List, P, Strong } from "./prose";
import { SetupChooser } from "./SetupChooser";

/**
 * Making a virtual environment and installing spidder into it: on macOS and
 * Linux or on Windows, with uv or with pip. Then the page's own last step:
 * `then` is its commands, `thenTitle` what they do. The macOS/Linux commands
 * were run as written against spidder from PyPI; keep it that way.
 */
export function SetupTabs({ then, thenTitle }: { then: string; thenTitle: string }) {
  const last = `# 4. ${thenTitle}\n${then}`;

  const uvUnix = `# 1. Once per computer: install uv itself (https://docs.astral.sh/uv/)
curl -LsSf https://astral.sh/uv/install.sh | sh
#    then open a new terminal, so it finds the uv command

# 2. Make a virtual environment and turn it on
uv venv                        # makes .venv (and fetches Python if you have none)
source .venv/bin/activate

# 3. Install spidder into it
uv pip install spidder

${last}`;

  const uvWindows = `# 1. Once per computer: install uv itself (https://docs.astral.sh/uv/)
powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
#    then open a new terminal, so it finds the uv command

# 2. Make a virtual environment and turn it on
uv venv                        # makes .venv (and fetches Python if you have none)
.venv\\Scripts\\activate

# 3. Install spidder into it
uv pip install spidder

${last}`;

  const pipUnix = `# 1. Make a virtual environment and turn it on
python3 -m venv .venv
source .venv/bin/activate

# 2. Install spidder into it
pip install spidder

${last.replace("# 4.", "# 3.")}`;

  const pipWindows = `# 1. Make a virtual environment and turn it on
py -m venv .venv
.venv\\Scripts\\activate

# 2. Install spidder into it
pip install spidder

${last.replace("# 4.", "# 3.")}`;

  const uvNote = (
    <P>
      <Strong>Why uv comes first:</Strong> uv is the tool that makes the environment (<C>uv venv</C>) and installs
      spidder into it (<C>uv pip install</C>, a faster <C>pip install</C>), so it has to be on your computer before it
      can do either. You install it once; every later project starts at step 2. It needs nothing installed first, not
      even Python.
    </P>
  );
  const pipNote = (
    <P>
      <C>venv</C> and <C>pip</C> come with Python, so there is nothing else to install. You need Python 3.10 or newer:{" "}
      <C>python3 --version</C> on macOS and Linux, or <C>py --version</C> on Windows, shows yours.
    </P>
  );

  return (
    <>
      <P>
        First, a <Strong>virtual environment</Strong>: a folder, <C>.venv</C>, that holds the packages for your
        spidder work, so they never mix with the rest of your computer&apos;s Python. Pick your system and a tool; both
        tools end in the same place.
      </P>
      <SetupChooser
        panels={{
          unix: {
            uv: (
              <>
                <CodeBlock lang="bash" title="Terminal: macOS & Linux, with uv" code={uvUnix} />
                {uvNote}
              </>
            ),
            pip: (
              <>
                <CodeBlock lang="bash" title="Terminal: macOS & Linux, with pip" code={pipUnix} />
                {pipNote}
              </>
            ),
          },
          windows: {
            uv: (
              <>
                <CodeBlock lang="bash" title="PowerShell: Windows, with uv" code={uvWindows} />
                {uvNote}
              </>
            ),
            pip: (
              <>
                <CodeBlock lang="bash" title="PowerShell: Windows, with pip" code={pipWindows} />
                {pipNote}
              </>
            ),
          },
        }}
      />
      <Callout kind="note" title="If something doesn't work">
        <List>
          <li>
            <Strong>
              <C>spidder: command not found</C>.
            </Strong>{" "}
            The environment isn&apos;t on in this terminal. Run the <C>activate</C> line again; it lasts until you close
            the terminal, and your prompt starts with <C>(.venv)</C> while it&apos;s on. <C>deactivate</C> turns it off.
          </li>
          <li>
            <Strong>
              <C>uv: command not found</C>.
            </Strong>{" "}
            Open a new terminal after installing uv, so it picks up the new command.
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
            with the environment on.
          </li>
        </List>
      </Callout>
    </>
  );
}

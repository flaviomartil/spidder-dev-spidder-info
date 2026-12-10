#!/usr/bin/env bash
# Compile the site's live demos with the real spidder compiler.
#
# The output in public/live/ is committed, so the site builds without Rust.
# Run this after changing anything in spidder/ or after a compiler change.
#
#   SPIDDER_REPO=~/Desktop/startup ./scripts/compile-demos.sh
set -euo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
repo="${SPIDDER_REPO:-$HOME/Desktop/startup}"
out="$here/public/live"

if [[ ! -f "$repo/Cargo.toml" ]]; then
  echo "error: spidder compiler repo not found at $repo (set SPIDDER_REPO)" >&2
  exit 1
fi

cargo build --quiet --manifest-path "$repo/Cargo.toml" --bin spidderc
mkdir -p "$out"
for src in "$here"/spidder/*.py; do
  "$repo/target/debug/spidderc" "$src" --out-dir "$out"
done

# What each demo's values write, as `spidderc explain` prints it.
explain_dir() {
  local from="$1" to="$2"
  mkdir -p "$to"
  for src in "$from"/*.py; do
    local name
    name="$(basename "$src" .py)"
    # Run from the demo folder so the report names the file as a learner would see it.
    (cd "$from" && "$repo/target/debug/spidderc" explain "$name.py") >"$to/$name.txt"
  done
}
explain_dir "$here/spidder" "$out/explain"

# The tutorial's demos, under plain names (counter.py, not learn_counter.py), in their own folder.
for src in "$here"/spidder/learn/*.py; do
  "$repo/target/debug/spidderc" "$src" --out-dir "$out/learn"
done
explain_dir "$here/spidder/learn" "$out/learn/explain"

# Real error messages, shown on the site. These files are meant to fail.
mkdir -p "$out/errors"
for src in "$here"/spidder/errors/*.py; do
  name="$(basename "$src" .py)"
  # Report paths relative to the demo folder, as a user would see them.
  if (cd "$here/spidder/errors" && "$repo/target/debug/spidderc" "$name.py" --out-dir /tmp/spidder-ui-should-not-exist) \
      >/dev/null 2>"$out/errors/$name.txt"; then
    echo "error: spidder/errors/$name.py compiled, but it is meant to fail" >&2
    exit 1
  fi
done
rm -rf /tmp/spidder-ui-should-not-exist

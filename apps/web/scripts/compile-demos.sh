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

# Real error messages, shown on the landing page. These files are meant to fail.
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

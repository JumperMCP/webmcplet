#!/usr/bin/env bash
# Build and test the files distributed to list maintainers. Run with GNU tar.
set -euo pipefail
root=$(cd "$(dirname "$0")/.." && pwd)
out=$(mkdir -p "${1:?provide an output directory}" && cd "$1" && pwd)
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
cd "$root"
tag=v$(node -p "require('./webmcplet.js').RELEASE")
bundle=webmcplet-$tag.tar.gz
digest=$(sha256sum webmcplet.js | cut -d' ' -f1)
grep -A2 -Fx "## ${tag#v}" CHANGELOG.md | grep -Fq "$digest"
files=(LICENSE README.md CHANGELOG.md SECURITY.md ABUSE-PREVENTION.md build.cjs markdown.js checkout.cjs try.js github.js webmcplet.js)
tar --sort=name --mtime=@0 --owner=0 --group=0 --numeric-owner --mode=0644 -czf "$out/$bundle" "${files[@]}"
(cd "$out" && sha256sum "$bundle" > SHA256SUMS)
tar -xzf "$out/$bundle" -C "$stage"
cd "$stage"
node build.cjs version
node build.cjs markdown "$root/example/README.md" --title Example --page-url https://example.org/list/ --out list.json
node build.cjs check list.json

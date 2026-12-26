#!/usr/bin/env bash
# Put the files in ./out on the live-data branch and keep the other files already there.
# The branch holds one commit at a time, so daily data does not pile up in the repository.
set -euo pipefail
URL="https://x-access-token:${TOKEN}@github.com/${GITHUB_REPOSITORY}.git"
rm -rf live
if ! git clone -q --depth 1 --branch live-data "$URL" live; then
  if git ls-remote --exit-code --heads "$URL" live-data >/dev/null; then
    echo "live-data exists but could not be read; stopping so that nothing in it is lost"; exit 1
  fi
  mkdir live
fi
rm -rf live/.git
cp out/* live/
echo "Daily data files for the site, made by the jobs in .github/workflows. Do not edit." > live/README.md
cd live
git init -q -b live-data
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git add -A
git commit -q -m "Live data"
git push -q -f "$URL" live-data

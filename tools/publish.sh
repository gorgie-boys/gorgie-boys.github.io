#!/usr/bin/env bash
# bash tools/publish.sh "what changed" [push]    run from the game's folder
# Puts one commit on top of what is online that holds exactly what the game needs (files.json) and the tools and notes; the originals the pictures and
# shapes were packed from stay out of it, and so does the long local history. Prints the commit. With "push" it goes online: GitHub Pages serves it a minute later.
set -e
node tools/stamp.mjs >&2
git fetch -q origin main
export GIT_INDEX_FILE="$(git rev-parse --git-dir)/pub-index"; rm -f "$GIT_INDEX_FILE"
{ node -e 'for(const k of Object.keys(JSON.parse(require("fs").readFileSync("files.json")).f))console.log(k)'; printf '%s\n' sw.js files.json README.md STORY.md .nojekyll .gitignore; ls -p tools | grep -v / | sed 's,^,tools/,'; } | git update-index --add --stdin
c=$(git commit-tree "$(git write-tree)" -p origin/main -m "$1" -m "Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>")
rm -f "$GIT_INDEX_FILE"; unset GIT_INDEX_FILE
[ "$2" = push ] && git push -q origin "$c:refs/heads/main" >&2 && git fetch -q origin main
echo "$c"

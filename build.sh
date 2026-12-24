#!/bin/sh
# Joins src/ into the single-file game (index.html) and syntax-checks the script.
cd "$(dirname "$0")" || exit 1
cat src/head.html src/engine.js src/hero.js src/dragon.js src/game.js src/tail.html > index.html
cat src/engine.js src/hero.js src/dragon.js src/game.js > "${TMPDIR:-/tmp}/cr-check.js"
node --check "${TMPDIR:-/tmp}/cr-check.js" && echo "BUILD OK"
